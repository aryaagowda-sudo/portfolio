import crypto from 'node:crypto'

const SESSION_COOKIE_NAME = 'arya_admin_session'
const SESSION_TTL_SECONDS = 60 * 60 * 8 // 8 hours

function getSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_DASHBOARD_PASSWORD || ''
}

export function isAuthConfigured() {
  return Boolean(process.env.ADMIN_DASHBOARD_PASSWORD && process.env.ADMIN_DASHBOARD_PASSWORD.length >= 8)
}

export function verifyAdminPassword(candidate) {
  const expected = process.env.ADMIN_DASHBOARD_PASSWORD || ''
  if (!expected || typeof candidate !== 'string') return false
  const a = crypto.createHash('sha256').update(candidate).digest()
  const b = crypto.createHash('sha256').update(expected).digest()
  return crypto.timingSafeEqual(a, b)
}

function signPayload(encodedPayload, secret) {
  return crypto.createHmac('sha256', secret).update(encodedPayload).digest('base64url')
}

export function createSessionToken() {
  const secret = getSecret()
  if (!secret) throw new Error('ADMIN_SESSION_SECRET or ADMIN_DASHBOARD_PASSWORD is required')
  const payload = {
    sub: 'admin',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    nonce: crypto.randomBytes(8).toString('hex'),
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = signPayload(encoded, secret)
  return `${encoded}.${sig}`
}

export function verifySessionToken(token) {
  const secret = getSecret()
  if (!secret || !token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  const expectedSig = signPayload(encoded, secret)
  const sigBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

export function parseCookies(request) {
  const header = request.headers.get('cookie') || ''
  const out = {}
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const k = part.slice(0, idx).trim()
    const v = part.slice(idx + 1).trim()
    if (k) out[k] = decodeURIComponent(v)
  }
  return out
}

export function getAuthenticatedSession(request) {
  if (!isAuthConfigured()) return null
  const cookies = parseCookies(request)
  const token = cookies[SESSION_COOKIE_NAME]
  return verifySessionToken(token)
}

export function buildSessionCookieHeader(request, token, maxAge = SESSION_TTL_SECONDS) {
  const isHttps =
    request.headers.get('x-forwarded-proto') === 'https' ||
    request.url.startsWith('https://') ||
    Boolean(process.env.VERCEL)
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ]
  if (isHttps) parts.push('Secure')
  return parts.join('; ')
}

export function requireAdmin(request) {
  if (!isAuthConfigured()) {
    return {
      ok: false,
      response: Response.json(
        {
          error: 'Admin authentication is not configured.',
          configured: false,
          requiredEnv: ['ADMIN_DASHBOARD_PASSWORD', 'ADMIN_SESSION_SECRET'],
        },
        { status: 503 }
      ),
    }
  }
  const session = getAuthenticatedSession(request)
  if (!session) {
    return {
      ok: false,
      response: Response.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 }),
    }
  }
  return { ok: true, session }
}
