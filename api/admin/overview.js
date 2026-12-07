import { requireAdmin } from '../_lib/auth.js'
import { cacheGet } from '../_lib/cache.js'
import { fetchGa4Overview } from '../_lib/ga4Client.js'
import { getSecurityConfig, getSecurityEvents, guardRequest } from '../_lib/security.js'
import { fetchUptimeOverview } from '../_lib/uptimeClient.js'
import { fetchVercelOverview } from '../_lib/vercelClient.js'

function summarizeVitals(samples = []) {
  const grouped = { LCP: [], INP: [], CLS: [], FCP: [], TTFB: [] }
  for (const s of samples) {
    if (grouped[s.name]) grouped[s.name].push(s)
  }

  const thresholds = {
    LCP: { good: 2500, poor: 4000, unit: 'ms' },
    INP: { good: 200, poor: 500, unit: 'ms' },
    CLS: { good: 0.1, poor: 0.25, unit: '' },
    FCP: { good: 1800, poor: 3000, unit: 'ms' },
    TTFB: { good: 800, poor: 1800, unit: 'ms' },
  }

  return Object.entries(grouped).map(([metric, items]) => {
    const t = thresholds[metric]
    if (items.length === 0) {
      return {
        metric,
        unit: t.unit,
        samples: 0,
        p75: null,
        latest: null,
        rating: 'no-data',
        goodThreshold: t.good,
      }
    }
    const sorted = items.map((i) => i.value).sort((a, b) => a - b)
    const p75Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.75))
    const p75 = sorted[p75Idx]
    const rating = p75 <= t.good ? 'good' : p75 <= t.poor ? 'needs-improvement' : 'poor'
    return {
      metric,
      unit: t.unit,
      samples: items.length,
      p75,
      latest: items[0].value,
      rating,
      goodThreshold: t.good,
    }
  })
}

function summarizeFirstPartyTraffic(entries = [], range = '7d') {
  const cutoffMap = {
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000,
  }
  const cutoff = Date.now() - (cutoffMap[range] || cutoffMap['7d'])
  const filtered = entries.filter((e) => new Date(e.timestamp).getTime() >= cutoff)
  const pageviews = filtered.filter((e) => e.type === 'pageview')
  const events = filtered.filter((e) => e.type === 'event')
  const uniqueSessions = new Set(filtered.map((e) => e.sessionId).filter(Boolean)).size

  const countBy = (arr, key) => {
    const map = new Map()
    for (const item of arr) {
      const val = item[key] || 'Unknown'
      map.set(val, (map.get(val) || 0) + 1)
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }

  const dayBuckets = new Map()
  for (const pv of pageviews) {
    const day = pv.timestamp.slice(0, 10)
    dayBuckets.set(day, (dayBuckets.get(day) || 0) + 1)
  }
  const timeseries = Array.from(dayBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, pageviews: count }))

  return {
    totalPageviews: pageviews.length,
    totalEvents: events.length,
    uniqueSessions,
    topPages: countBy(pageviews, 'path'),
    referrers: countBy(pageviews, 'referrer'),
    devices: countBy(pageviews, 'device'),
    browsers: countBy(pageviews, 'browser'),
    countries: countBy(pageviews, 'country'),
    recentEvents: events.slice(0, 15),
    timeseries,
  }
}

export async function GET(request) {
  const guard = await guardRequest(request, { bucket: 'api', routeName: '/api/admin/overview' })
  if (!guard.allowed) return guard.response

  const auth = requireAdmin(request)
  if (!auth.ok) {
    await guard.finalize(auth.response.status)
    return auth.response
  }

  try {
    const url = new URL(request.url)
    const range = ['24h', '7d', '30d'].includes(url.searchParams.get('range'))
      ? url.searchParams.get('range')
      : '7d'
    const origin = url.origin

    const [vercel, ga4, uptime, vitalsRaw, trafficRaw, securityEvents] = await Promise.all([
      fetchVercelOverview(range),
      fetchGa4Overview(range),
      fetchUptimeOverview(origin),
      cacheGet('telemetry:vitals:v1'),
      cacheGet('telemetry:traffic:v1'),
      getSecurityEvents(),
    ])

    const vitalsSummary = summarizeVitals(Array.isArray(vitalsRaw) ? vitalsRaw : [])
    const firstPartyTraffic = summarizeFirstPartyTraffic(
      Array.isArray(trafficRaw) ? trafficRaw : [],
      range
    )

    const apiStats = {
      totalRecorded: securityEvents.length,
      blockedCount: securityEvents.filter((e) => e.outcome === 'blocked').length,
      monitoredRiskCount: securityEvents.filter((e) => e.outcome === 'monitored').length,
      errorCount: securityEvents.filter((e) => e.status >= 500).length,
      avgLatencyMs:
        securityEvents.length > 0
          ? Math.round(
              securityEvents.reduce((acc, e) => acc + (e.durationMs || 0), 0) /
                securityEvents.length
            )
          : null,
      recentRequests: securityEvents.slice(0, 30),
    }

    const payload = {
      range,
      generatedAt: new Date().toISOString(),
      vercel,
      ga4,
      uptime,
      firstParty: {
        vitals: vitalsSummary,
        recentVitals: Array.isArray(vitalsRaw) ? vitalsRaw.slice(0, 20) : [],
        traffic: firstPartyTraffic,
      },
      apiMonitoring: apiStats,
      securityConfig: getSecurityConfig(),
      publicTracking: {
        vercelAnalyticsInstalled: true,
        vercelSpeedInsightsInstalled: true,
        ga4MeasurementIdConfigured: Boolean(process.env.VITE_GA_MEASUREMENT_ID),
        clarityProjectIdConfigured: Boolean(process.env.VITE_CLARITY_PROJECT_ID),
      },
    }

    await guard.finalize(200)
    return Response.json(payload, { status: 200, headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('Admin overview error:', err)
    await guard.finalize(500)
    return Response.json({ error: 'Failed to aggregate monitoring overview.' }, { status: 500 })
  }
}
