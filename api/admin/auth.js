import {
  buildSessionCookieHeader,
  createSessionToken,
  getAuthenticatedSession,
  isAuthConfigured,
  verifyAdminPassword,
} from '../_lib/auth.js'
import { guardRequest } from '../_lib/security.js'

export async function GET(request) {
  const guard = await guardRequest(request, { bucket: 'api', routeName: '/api/admin/auth' })
  if (!guard.allowed) return guard.response

  const configured = isAuthConfigured()
  const session = configured ? getAuthenticatedSession(request) : null
  await guard.finalize(200)

  return Response.json(
    {
      configured,
      authenticated: Boolean(session),
      expiresAt: session?.exp ? new Date(session.exp * 1000).toISOString() : null,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  )
}

export async function POST(request) {
  const guard = await guardRequest(request, { bucket: 'auth', routeName: '/api/admin/auth' })
  if (!guard.allowed) return guard.response

  try {
    if (!isAuthConfigured()) {
      await guard.finalize(503)
      return Response.json(
        {
          error: 'ADMIN_DASHBOARD_PASSWORD (min 8 chars) is not configured in environment variables.',
          configured: false,
        },
        { status: 503 }
      )
    }

    const body = await request.json()
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!verifyAdminPassword(password)) {
      await guard.finalize(401, 'auth_failed')
      return Response.json({ error: 'Invalid credentials.' }, { status: 401 })
    }

    const token = createSessionToken()
    const cookieHeader = buildSessionCookieHeader(request, token)
    await guard.finalize(200)

    return Response.json(
      { authenticated: true },
      {
        status: 200,
        headers: {
          'Set-Cookie': cookieHeader,
          'Cache-Control': 'no-store',
        },
      }
    )
  } catch (err) {
    console.error('Admin auth error:', err)
    await guard.finalize(400)
    return Response.json({ error: 'Invalid login payload.' }, { status: 400 })
  }
}

export async function DELETE(request) {
  const guard = await guardRequest(request, { bucket: 'auth', routeName: '/api/admin/auth' })
  if (!guard.allowed) return guard.response

  const clearCookie = buildSessionCookieHeader(request, '', 0)
  await guard.finalize(200)
  return Response.json(
    { authenticated: false },
    {
      status: 200,
      headers: {
        'Set-Cookie': clearCookie,
        'Cache-Control': 'no-store',
      },
    }
  )
}
