import crypto from 'node:crypto'
import { cacheGet, cacheSet } from './cache.js'

const SECURITY_EVENTS_KEY = 'sec:events:v1'
const RUNTIME_BLOCKLIST_KEY = 'sec:blocklist:v1'
const MAX_EVENTS = 120

const SUSPICIOUS_PATH_OR_QUERY_PATTERNS = [
  /\.\.\//i,
  /%2e%2e/i,
  /<script\b/i,
  /\bunion\s+select\b/i,
  /\bdrop\s+table\b/i,
  /\/wp-admin|\/wp-login\.php|\/\.env|\/\.git\//i,
]

const SUSPICIOUS_UA_PATTERNS = [
  /\b(sqlmap|nikto|masscan|zgrab|nmap|acunetix|nessus)\b/i,
]

export function getSecurityConfig() {
  const mode = (process.env.SECURITY_MODE || 'monitor').toLowerCase() === 'enforce' ? 'enforce' : 'monitor'
  const envBlockedIps = (process.env.BLOCKED_IPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  return {
    mode,
    envBlockedIps,
    windowSec: Number(process.env.RATE_LIMIT_WINDOW_SEC || 60),
    limits: {
      api: Number(process.env.RATE_LIMIT_API_MAX || 60),
      auth: Number(process.env.RATE_LIMIT_AUTH_MAX || 10),
      telemetry: Number(process.env.RATE_LIMIT_TELEMETRY_MAX || 30),
    },
  }
}

export function extractClientIp(request) {
  const xff = request.headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0].trim()
  return request.headers.get('x-real-ip') || '127.0.0.1'
}

export function maskIp(ip) {
  if (!ip) return 'unknown'
  if (ip.includes('.')) {
    const parts = ip.split('.')
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.x`
  }
  return `${ip.slice(0, 12)}…`
}

function hashIp(ip) {
  return crypto.createHash('sha256').update(ip || 'unknown').digest('hex').slice(0, 12)
}

export async function getRuntimeBlocklist() {
  const stored = await cacheGet(RUNTIME_BLOCKLIST_KEY)
  return Array.isArray(stored) ? stored : []
}

export async function updateRuntimeBlocklist(ips) {
  const clean = [...new Set(ips.map((s) => String(s).trim()).filter(Boolean))]
  await cacheSet(RUNTIME_BLOCKLIST_KEY, clean, 60 * 60 * 24)
  return clean
}

export async function getSecurityEvents() {
  const events = await cacheGet(SECURITY_EVENTS_KEY)
  return Array.isArray(events) ? events : []
}

export async function recordApiEvent(event) {
  try {
    const existing = await getSecurityEvents()
    const next = [event, ...existing].slice(0, MAX_EVENTS)
    await cacheSet(SECURITY_EVENTS_KEY, next, 60 * 60 * 24)
  } catch (err) {
    console.error('Failed to record API event:', err)
  }
}

/**
 * Evaluates IP blocks, suspicious probes, and per-IP rate limits.
 * In `monitor` mode, suspicious/rate-limited traffic is logged without blocking.
 */
export async function guardRequest(request, { bucket = 'api', routeName = '/api' } = {}) {
  const startedAt = Date.now()
  const config = getSecurityConfig()
  const ip = extractClientIp(request)
  const ua = request.headers.get('user-agent') || ''
  const url = new URL(request.url)
  let fullTarget = `${url.pathname}${url.search}`
  try {
    fullTarget = decodeURIComponent(fullTarget.replace(/\+/g, ' '))
  } catch {
    // Keep raw target if malformed URI encoding
  }

  const runtimeBlocked = await getRuntimeBlocklist()
  const isBlockedIp = config.envBlockedIps.includes(ip) || runtimeBlocked.includes(ip)

  let riskReason = null
  if (isBlockedIp) {
    riskReason = 'blocked_ip'
  } else if (SUSPICIOUS_PATH_OR_QUERY_PATTERNS.some((re) => re.test(fullTarget))) {
    riskReason = 'suspicious_payload'
  } else if (SUSPICIOUS_UA_PATTERNS.some((re) => re.test(ua))) {
    riskReason = 'scanner_user_agent'
  } else if (!ua.trim()) {
    riskReason = 'missing_user_agent'
  }

  // Fixed-window rate limiting per IP + bucket
  const limit = config.limits[bucket] ?? config.limits.api
  const windowSlot = Math.floor(Date.now() / (config.windowSec * 1000))
  const rateKey = `rl:${bucket}:${hashIp(ip)}:${windowSlot}`
  const currentCount = Number((await cacheGet(rateKey)) || 0) + 1
  await cacheSet(rateKey, currentCount, config.windowSec + 5)

  const isRateLimited = currentCount > limit
  if (!riskReason && isRateLimited) {
    riskReason = 'rate_limit_exceeded'
  }

  const shouldBlock =
    isBlockedIp || (config.mode === 'enforce' && Boolean(riskReason))

  const finalize = async (status, extraOutcome = null) => {
    const durationMs = Date.now() - startedAt
    await recordApiEvent({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      method: request.method,
      path: routeName,
      status,
      durationMs,
      ipMasked: maskIp(ip),
      bucket,
      rateCount: currentCount,
      rateLimit: limit,
      mode: config.mode,
      riskFlag: riskReason,
      outcome: extraOutcome || (shouldBlock ? 'blocked' : riskReason ? 'monitored' : 'allowed'),
    })
  }

  if (shouldBlock) {
    const status = isRateLimited && !isBlockedIp ? 429 : 403
    await finalize(status, 'blocked')
    return {
      allowed: false,
      response: Response.json(
        {
          error: status === 429 ? 'Too many requests. Please slow down.' : 'Access denied by security policy.',
          code: riskReason,
        },
        {
          status,
          headers: {
            'X-RateLimit-Limit': String(limit),
            'X-RateLimit-Remaining': String(Math.max(0, limit - currentCount)),
            'X-Security-Mode': config.mode,
          },
        }
      ),
      finalize,
    }
  }

  return {
    allowed: true,
    rateLimit: {
      limit,
      remaining: Math.max(0, limit - currentCount),
      mode: config.mode,
      riskReason,
    },
    finalize,
  }
}
