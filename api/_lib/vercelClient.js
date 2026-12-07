import { cachedFetch } from './cache.js'

const VERCEL_API_BASE = 'https://api.vercel.com'

export function getVercelConfig() {
  return {
    token: process.env.VERCEL_TOKEN || '',
    projectId: process.env.VERCEL_PROJECT_ID || '',
    teamId: process.env.VERCEL_TEAM_ID || '',
    configured: Boolean(process.env.VERCEL_TOKEN && process.env.VERCEL_PROJECT_ID),
  }
}

async function vercelFetch(path, { method = 'GET', body = null, token, teamId } = {}) {
  const url = new URL(`${VERCEL_API_BASE}${path}`)
  if (teamId && !url.searchParams.has('teamId')) {
    url.searchParams.set('teamId', teamId)
  }

  const res = await fetch(url.toString(), {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })

  const text = await res.text()
  let parsed = null
  try {
    parsed = text ? JSON.parse(text) : null
  } catch {
    parsed = { raw: text }
  }

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      error: parsed?.error?.message || parsed?.message || `Vercel API HTTP ${res.status}`,
      data: null,
    }
  }

  return { ok: true, status: res.status, data: parsed, error: null }
}

function getDateWindow(range = '7d') {
  const now = Date.now()
  const msMap = {
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000,
  }
  const span = msMap[range] || msMap['7d']
  return {
    since: now - span,
    until: now,
    sinceIso: new Date(now - span).toISOString(),
    untilIso: new Date(now).toISOString(),
  }
}

export async function fetchVercelOverview(range = '7d') {
  const cfg = getVercelConfig()
  if (!cfg.configured) {
    return {
      configured: false,
      requiredEnv: ['VERCEL_TOKEN', 'VERCEL_PROJECT_ID', 'VERCEL_TEAM_ID (optional)'],
      project: null,
      deployments: [],
      webAnalytics: { available: false, reason: 'VERCEL_TOKEN and VERCEL_PROJECT_ID not configured.' },
      speedInsights: { available: false, reason: 'VERCEL_TOKEN and VERCEL_PROJECT_ID not configured.' },
      usage: { available: false, reason: 'VERCEL_TOKEN and VERCEL_PROJECT_ID not configured.' },
    }
  }

  const cacheKey = `vercel:overview:${cfg.projectId}:${range}`
  const { data } = await cachedFetch(cacheKey, 60, async () => {
    const { sinceIso, untilIso } = getDateWindow(range)
    const { token, projectId, teamId } = cfg

    const [projectRes, deploymentsRes, statsRes, timeseriesRes, pathsRes, referrersRes, countriesRes, devicesRes, browsersRes, usageRes] =
      await Promise.all([
        vercelFetch(`/v9/projects/${encodeURIComponent(projectId)}`, { token, teamId }),
        vercelFetch(`/v6/deployments?projectId=${encodeURIComponent(projectId)}&limit=15`, {
          token,
          teamId,
        }),
        vercelFetch(
          `/v1/web/insights/stats?projectId=${encodeURIComponent(projectId)}&from=${encodeURIComponent(sinceIso)}&to=${encodeURIComponent(untilIso)}`,
          { token, teamId }
        ),
        vercelFetch(
          `/v1/web/insights/timeseries?projectId=${encodeURIComponent(projectId)}&from=${encodeURIComponent(sinceIso)}&to=${encodeURIComponent(untilIso)}`,
          { token, teamId }
        ),
        vercelFetch(
          `/v1/web/insights/stats/path?projectId=${encodeURIComponent(projectId)}&from=${encodeURIComponent(sinceIso)}&to=${encodeURIComponent(untilIso)}&limit=10`,
          { token, teamId }
        ),
        vercelFetch(
          `/v1/web/insights/stats/referrer?projectId=${encodeURIComponent(projectId)}&from=${encodeURIComponent(sinceIso)}&to=${encodeURIComponent(untilIso)}&limit=10`,
          { token, teamId }
        ),
        vercelFetch(
          `/v1/web/insights/stats/country?projectId=${encodeURIComponent(projectId)}&from=${encodeURIComponent(sinceIso)}&to=${encodeURIComponent(untilIso)}&limit=10`,
          { token, teamId }
        ),
        vercelFetch(
          `/v1/web/insights/stats/device_type?projectId=${encodeURIComponent(projectId)}&from=${encodeURIComponent(sinceIso)}&to=${encodeURIComponent(untilIso)}&limit=10`,
          { token, teamId }
        ),
        vercelFetch(
          `/v1/web/insights/stats/client_name?projectId=${encodeURIComponent(projectId)}&from=${encodeURIComponent(sinceIso)}&to=${encodeURIComponent(untilIso)}&limit=10`,
          { token, teamId }
        ),
        vercelFetch(
          `/v2/usage?projectId=${encodeURIComponent(projectId)}&from=${encodeURIComponent(sinceIso)}&to=${encodeURIComponent(untilIso)}`,
          { token, teamId }
        ),
      ])

    const deployments = Array.isArray(deploymentsRes.data?.deployments)
      ? deploymentsRes.data.deployments.map((d) => ({
          id: d.uid || d.id,
          name: d.name,
          url: d.url ? `https://${d.url}` : null,
          state: d.state || d.readyState,
          target: d.target || 'preview',
          createdAt: d.createdAt || d.created,
          buildingAt: d.buildingAt || null,
          ready: d.ready || null,
          buildDurationSec:
            d.ready && d.buildingAt ? Math.max(0, Math.round((d.ready - d.buildingAt) / 1000)) : null,
          commitSha: d.meta?.githubCommitSha?.slice(0, 7) || null,
          commitMessage: d.meta?.githubCommitMessage || null,
          commitRef: d.meta?.githubCommitRef || null,
          creator: d.creator?.username || null,
          inspectorUrl: d.inspectorUrl || null,
        }))
      : []

    const project = projectRes.ok
      ? {
          id: projectRes.data.id,
          name: projectRes.data.name,
          framework: projectRes.data.framework,
          nodeVersion: projectRes.data.nodeVersion,
          updatedAt: projectRes.data.updatedAt,
          analyticsEnabled: Boolean(projectRes.data.analytics?.id || projectRes.data.webAnalytics?.isEnabled),
          speedInsightsEnabled: Boolean(projectRes.data.speedInsights?.id || projectRes.data.speedInsights?.hasData),
          link: projectRes.data.link || null,
          targets: projectRes.data.targets?.production
            ? {
                productionUrl: projectRes.data.targets.production.url
                  ? `https://${projectRes.data.targets.production.url}`
                  : null,
                aliases: projectRes.data.targets.production.alias || [],
              }
            : null,
        }
      : { error: projectRes.error, status: projectRes.status }

    const webAnalyticsAvailable = statsRes.ok
    const webAnalytics = webAnalyticsAvailable
      ? {
          available: true,
          summary: statsRes.data,
          timeseries: timeseriesRes.ok ? timeseriesRes.data?.data || timeseriesRes.data : [],
          topPages: pathsRes.ok ? pathsRes.data?.data || pathsRes.data : [],
          referrers: referrersRes.ok ? referrersRes.data?.data || referrersRes.data : [],
          countries: countriesRes.ok ? countriesRes.data?.data || countriesRes.data : [],
          devices: devicesRes.ok ? devicesRes.data?.data || devicesRes.data : [],
          browsers: browsersRes.ok ? browsersRes.data?.data || browsersRes.data : [],
        }
      : {
          available: false,
          status: statsRes.status,
          reason:
            statsRes.error ||
            'Vercel Web Analytics API unavailable (may require Pro/Enterprise API scope or enabling Web Analytics in Vercel Dashboard).',
        }

    const usage = usageRes.ok
      ? {
          available: true,
          data: usageRes.data,
        }
      : {
          available: false,
          status: usageRes.status,
          reason:
            usageRes.error ||
            'Vercel Usage API returned insufficient permissions or is restricted on your current plan.',
        }

    return {
      configured: true,
      project,
      deployments,
      deploymentsError: deploymentsRes.ok ? null : deploymentsRes.error,
      webAnalytics,
      speedInsights: {
        available: Boolean(project?.speedInsightsEnabled),
        reason: project?.speedInsightsEnabled
          ? 'Speed Insights enabled on project; live browser vitals are also captured via /api/telemetry.'
          : 'Enable Speed Insights in Vercel Dashboard and view live Core Web Vitals captured via web-vitals.',
      },
      usage,
    }
  })

  return data
}

export async function fetchVercelFirewall() {
  const cfg = getVercelConfig()
  if (!cfg.configured) {
    return {
      configured: false,
      requiredEnv: ['VERCEL_TOKEN', 'VERCEL_PROJECT_ID'],
      firewall: null,
    }
  }

  const res = await vercelFetch(
    `/v1/security/firewall/config/active?projectId=${encodeURIComponent(cfg.projectId)}`,
    { token: cfg.token, teamId: cfg.teamId }
  )

  if (!res.ok) {
    return {
      configured: true,
      available: false,
      status: res.status,
      error: res.error,
      firewall: null,
    }
  }

  return {
    configured: true,
    available: true,
    firewall: res.data,
  }
}

export async function updateVercelFirewallAttackMode(active) {
  const cfg = getVercelConfig()
  if (!cfg.configured) {
    return { ok: false, error: 'VERCEL_TOKEN and VERCEL_PROJECT_ID are required.' }
  }
  return vercelFetch(
    `/v1/security/attack-mode?projectId=${encodeURIComponent(cfg.projectId)}`,
    {
      method: 'POST',
      token: cfg.token,
      teamId: cfg.teamId,
      body: {
        projectId: cfg.projectId,
        attackModeEnabled: Boolean(active),
      },
    }
  )
}
