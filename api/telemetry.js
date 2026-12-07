import { cacheGet, cacheSet } from './_lib/cache.js'
import { guardRequest } from './_lib/security.js'
import { requireAdmin } from './_lib/auth.js'

const VITALS_KEY = 'telemetry:vitals:v1'
const TRAFFIC_KEY = 'telemetry:traffic:v1'
const ALLOWED_VITALS = new Set(['LCP', 'INP', 'CLS', 'FCP', 'TTFB'])
const MAX_SAMPLES = 200

function parseDeviceCategory(ua = '') {
  if (/mobile|iphone|android/i.test(ua)) return 'Mobile'
  if (/ipad|tablet/i.test(ua)) return 'Tablet'
  return 'Desktop'
}

function parseBrowserName(ua = '') {
  if (/edg\//i.test(ua)) return 'Edge'
  if (/chrome|crios/i.test(ua) && !/edg/i.test(ua)) return 'Chrome'
  if (/firefox|fxios/i.test(ua)) return 'Firefox'
  if (/safari/i.test(ua) && !/chrome/i.test(ua)) return 'Safari'
  return 'Other'
}

export async function POST(request) {
  const guard = await guardRequest(request, { bucket: 'telemetry', routeName: '/api/telemetry' })
  if (!guard.allowed) return guard.response

  try {
    const body = await request.json()
    if (!body || typeof body !== 'object') {
      await guard.finalize(400)
      return Response.json({ error: 'Invalid telemetry payload' }, { status: 400 })
    }

    const ua = request.headers.get('user-agent') || ''
    const country = request.headers.get('x-vercel-ip-country') || null
    const nowIso = new Date().toISOString()

    if (body.type === 'vital') {
      const name = String(body.name || '').toUpperCase()
      const value = Number(body.value)
      if (!ALLOWED_VITALS.has(name) || !Number.isFinite(value) || value < 0 || value > 120000) {
        await guard.finalize(400)
        return Response.json({ error: 'Invalid web vital metric' }, { status: 400 })
      }
      const existing = (await cacheGet(VITALS_KEY)) || []
      const sample = {
        name,
        value: name === 'CLS' ? Number(value.toFixed(4)) : Math.round(value),
        rating: ['good', 'needs-improvement', 'poor'].includes(body.rating) ? body.rating : 'good',
        path: String(body.path || '/').slice(0, 120),
        timestamp: nowIso,
      }
      await cacheSet(VITALS_KEY, [sample, ...existing].slice(0, MAX_SAMPLES), 60 * 60 * 24 * 7)
    } else if (body.type === 'pageview' || body.type === 'event') {
      const path = String(body.path || '/').slice(0, 120)
      if (path.startsWith('/admin')) {
        await guard.finalize(204)
        return new Response(null, { status: 204 })
      }
      const existing = (await cacheGet(TRAFFIC_KEY)) || []
      const entry = {
        type: body.type,
        path,
        referrer: body.referrer ? String(body.referrer).slice(0, 140) : 'Direct',
        eventName: body.eventName ? String(body.eventName).slice(0, 60) : null,
        sessionId: body.sessionId ? String(body.sessionId).slice(0, 48) : null,
        device: parseDeviceCategory(ua),
        browser: parseBrowserName(ua),
        country: country || 'Local / Unknown',
        timestamp: nowIso,
      }
      await cacheSet(TRAFFIC_KEY, [entry, ...existing].slice(0, MAX_SAMPLES), 60 * 60 * 24 * 7)
    } else {
      await guard.finalize(400)
      return Response.json({ error: 'Unsupported telemetry type' }, { status: 400 })
    }

    await guard.finalize(202)
    return Response.json({ accepted: true }, { status: 202 })
  } catch (err) {
    console.error('Telemetry POST error:', err)
    await guard.finalize(400)
    return Response.json({ error: 'Malformed JSON body' }, { status: 400 })
  }
}

export async function GET(request) {
  const guard = await guardRequest(request, { bucket: 'api', routeName: '/api/telemetry' })
  if (!guard.allowed) return guard.response

  const auth = requireAdmin(request)
  if (!auth.ok) {
    await guard.finalize(auth.response.status)
    return auth.response
  }

  try {
    const [vitals, traffic] = await Promise.all([
      cacheGet(VITALS_KEY),
      cacheGet(TRAFFIC_KEY),
    ])
    await guard.finalize(200)
    return Response.json({
      vitals: Array.isArray(vitals) ? vitals : [],
      traffic: Array.isArray(traffic) ? traffic : [],
    })
  } catch (err) {
    console.error('Telemetry GET error:', err)
    await guard.finalize(500)
    return Response.json({ error: 'Failed to read telemetry cache' }, { status: 500 })
  }
}
