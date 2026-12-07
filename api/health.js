import { guardRequest } from './_lib/security.js'
import { isAuthConfigured } from './_lib/auth.js'
import { getVercelConfig } from './_lib/vercelClient.js'
import { getGa4Config } from './_lib/ga4Client.js'

export async function GET(request) {
  const guard = await guardRequest(request, { bucket: 'api', routeName: '/api/health' })
  if (!guard.allowed) return guard.response

  try {
    const payload = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV || 'development',
      region: process.env.VERCEL_REGION || 'local',
      integrations: {
        adminAuth: isAuthConfigured(),
        vercelApi: getVercelConfig().configured,
        ga4Measurement: Boolean(process.env.VITE_GA_MEASUREMENT_ID),
        ga4DataApi: getGa4Config().configured,
        clarity: Boolean(process.env.VITE_CLARITY_PROJECT_ID),
        uptimeRobot: Boolean(process.env.UPTIMEROBOT_API_KEY),
      },
    }
    await guard.finalize(200)
    return Response.json(payload, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (err) {
    console.error('Health endpoint error:', err)
    await guard.finalize(500)
    return Response.json({ status: 'error' }, { status: 500 })
  }
}
