import crypto from 'node:crypto'
import { cachedFetch } from './cache.js'

export function getGa4Config() {
  const propertyId = process.env.GA4_PROPERTY_ID || ''
  const clientEmail = process.env.GA4_CLIENT_EMAIL || ''
  const privateKey = (process.env.GA4_PRIVATE_KEY || '').replace(/\\n/g, '\n')
  return {
    propertyId,
    clientEmail,
    privateKey,
    configured: Boolean(propertyId && clientEmail && privateKey),
  }
}

async function getGoogleAccessToken(clientEmail, privateKey) {
  const now = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url')
  const claim = Buffer.from(
    JSON.stringify({
      iss: clientEmail,
      scope: 'https://www.googleapis.com/auth/analytics.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  ).toString('base64url')

  const signingInput = `${header}.${claim}`
  const signer = crypto.createSign('RSA-SHA256')
  signer.update(signingInput)
  const signature = signer.sign(privateKey, 'base64url')

  const jwt = `${signingInput}.${signature}`
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  })
  const data = await res.json()
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || 'Failed to obtain GA4 OAuth token')
  }
  return data.access_token
}

async function runGa4Report(propertyId, accessToken, body) {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runReport`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  )
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data?.error?.message || `GA4 Data API HTTP ${res.status}`)
  }
  return data
}

export async function fetchGa4Overview(range = '7d') {
  const cfg = getGa4Config()
  if (!cfg.configured) {
    return {
      configured: false,
      requiredEnv: ['GA4_PROPERTY_ID', 'GA4_CLIENT_EMAIL', 'GA4_PRIVATE_KEY'],
      measurementIdConfigured: Boolean(process.env.VITE_GA_MEASUREMENT_ID),
    }
  }

  const startDate = range === '24h' ? 'yesterday' : range === '30d' ? '30daysAgo' : '7daysAgo'
  const cacheKey = `ga4:overview:${cfg.propertyId}:${range}`

  try {
    const { data } = await cachedFetch(cacheKey, 120, async () => {
      const token = await getGoogleAccessToken(cfg.clientEmail, cfg.privateKey)
      const [summaryReport, pagesReport, sourceReport] = await Promise.all([
        runGa4Report(cfg.propertyId, token, {
          dateRanges: [{ startDate, endDate: 'today' }],
          metrics: [
            { name: 'activeUsers' },
            { name: 'sessions' },
            { name: 'screenPageViews' },
            { name: 'averageSessionDuration' },
            { name: 'engagementRate' },
          ],
        }),
        runGa4Report(cfg.propertyId, token, {
          dateRanges: [{ startDate, endDate: 'today' }],
          dimensions: [{ name: 'pagePath' }],
          metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
          limit: 8,
        }),
        runGa4Report(cfg.propertyId, token, {
          dateRanges: [{ startDate, endDate: 'today' }],
          dimensions: [{ name: 'sessionSourceMedium' }],
          metrics: [{ name: 'sessions' }, { name: 'activeUsers' }],
          limit: 8,
        }),
      ])

      const row = summaryReport.rows?.[0]?.metricValues || []
      return {
        configured: true,
        available: true,
        summary: {
          activeUsers: Number(row[0]?.value || 0),
          sessions: Number(row[1]?.value || 0),
          pageViews: Number(row[2]?.value || 0),
          avgSessionDurationSec: Math.round(Number(row[3]?.value || 0)),
          engagementRate: Number((Number(row[4]?.value || 0) * 100).toFixed(1)),
        },
        topPages: (pagesReport.rows || []).map((r) => ({
          path: r.dimensionValues?.[0]?.value || '/',
          views: Number(r.metricValues?.[0]?.value || 0),
          users: Number(r.metricValues?.[1]?.value || 0),
        })),
        sources: (sourceReport.rows || []).map((r) => ({
          source: r.dimensionValues?.[0]?.value || '(direct)',
          sessions: Number(r.metricValues?.[0]?.value || 0),
          users: Number(r.metricValues?.[1]?.value || 0),
        })),
      }
    })
    return data
  } catch (err) {
    console.error('GA4 Data API error:', err)
    return {
      configured: true,
      available: false,
      error: err.message || 'GA4 Data API request failed',
    }
  }
}
