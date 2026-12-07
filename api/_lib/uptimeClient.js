import { cachedFetch } from './cache.js'

export async function runLiveHttpProbe(targetUrl) {
  if (!targetUrl) {
    return {
      available: false,
      reason: 'SITE_URL not configured and request origin unavailable.',
    }
  }
  const started = Date.now()
  try {
    const res = await fetch(targetUrl, {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(6000),
    })
    return {
      available: true,
      url: targetUrl,
      status: res.status,
      ok: res.ok,
      responseTimeMs: Date.now() - started,
      checkedAt: new Date().toISOString(),
    }
  } catch (err) {
    console.error('Live HTTP probe failed:', err)
    return {
      available: true,
      url: targetUrl,
      status: 0,
      ok: false,
      responseTimeMs: Date.now() - started,
      error: err.message || 'Probe failed',
      checkedAt: new Date().toISOString(),
    }
  }
}

export async function fetchUptimeOverview(fallbackOrigin) {
  const apiKey = process.env.UPTIMEROBOT_API_KEY || ''
  const probeUrl = process.env.SITE_URL || fallbackOrigin || ''
  const liveProbe = await runLiveHttpProbe(probeUrl)

  if (!apiKey) {
    return {
      configured: false,
      requiredEnv: ['UPTIMEROBOT_API_KEY', 'SITE_URL (optional)'],
      liveProbe,
      monitors: [],
    }
  }

  try {
    const { data } = await cachedFetch('uptime:uptimerobot:v1', 60, async () => {
      const body = new URLSearchParams({
        api_key: apiKey,
        format: 'json',
        logs: '1',
        logs_limit: '15',
        response_times: '1',
        response_times_limit: '24',
        custom_uptime_ratios: '1-7-30',
        alert_contacts: '1',
      })

      const res = await fetch('https://api.uptimerobot.com/v2/getMonitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      })

      const json = await res.json()
      if (!res.ok || json.stat !== 'ok') {
        throw new Error(json?.error?.message || 'UptimeRobot API request failed')
      }

      const statusLabelMap = {
        0: 'Paused',
        1: 'Not checked yet',
        2: 'Up',
        8: 'Seems down',
        9: 'Down',
      }

      const monitors = (json.monitors || []).map((m) => {
        const [u24, u7, u30] = (m.custom_uptime_ratio || '').split('-').map((n) => Number(n || 0))
        return {
          id: m.id,
          name: m.friendly_name,
          url: m.url,
          statusCode: m.status,
          statusLabel: statusLabelMap[m.status] || 'Unknown',
          uptime24h: u24 || null,
          uptime7d: u7 || null,
          uptime30d: u30 || null,
          averageResponseMs: m.average_response_time ? Math.round(Number(m.average_response_time)) : null,
          responseTimes: (m.response_times || []).map((rt) => ({
            datetime: rt.datetime * 1000,
            value: rt.value,
          })),
          logs: (m.logs || []).map((l) => ({
            type: l.type,
            datetime: l.datetime * 1000,
            durationSec: l.duration,
            reason: l.reason?.detail || l.reason?.code || null,
          })),
          alertContactsCount: Array.isArray(m.alert_contacts) ? m.alert_contacts.length : 0,
        }
      })

      return {
        configured: true,
        available: true,
        monitors,
      }
    })

    return {
      ...data,
      liveProbe,
    }
  } catch (err) {
    console.error('UptimeRobot fetch error:', err)
    return {
      configured: true,
      available: false,
      error: err.message || 'Failed to query UptimeRobot',
      liveProbe,
      monitors: [],
    }
  }
}
