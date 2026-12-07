import { requireAdmin } from '../_lib/auth.js'
import {
  getRuntimeBlocklist,
  getSecurityConfig,
  getSecurityEvents,
  guardRequest,
  updateRuntimeBlocklist,
} from '../_lib/security.js'
import { fetchVercelFirewall, updateVercelFirewallAttackMode } from '../_lib/vercelClient.js'

export async function GET(request) {
  const guard = await guardRequest(request, { bucket: 'api', routeName: '/api/admin/firewall' })
  if (!guard.allowed) return guard.response

  const auth = requireAdmin(request)
  if (!auth.ok) {
    await guard.finalize(auth.response.status)
    return auth.response
  }

  try {
    const [vercelWaf, runtimeBlockedIps, events] = await Promise.all([
      fetchVercelFirewall(),
      getRuntimeBlocklist(),
      getSecurityEvents(),
    ])

    await guard.finalize(200)
    return Response.json({
      appSecurity: {
        ...getSecurityConfig(),
        runtimeBlockedIps,
        flaggedEvents: events.filter((e) => Boolean(e.riskFlag)).slice(0, 40),
      },
      vercelWaf,
    })
  } catch (err) {
    console.error('Firewall GET error:', err)
    await guard.finalize(500)
    return Response.json({ error: 'Failed to load firewall status.' }, { status: 500 })
  }
}

export async function POST(request) {
  const guard = await guardRequest(request, { bucket: 'api', routeName: '/api/admin/firewall' })
  if (!guard.allowed) return guard.response

  const auth = requireAdmin(request)
  if (!auth.ok) {
    await guard.finalize(auth.response.status)
    return auth.response
  }

  try {
    const body = await request.json()
    const action = body?.action

    if (action === 'block_ip') {
      const ip = String(body.ip || '').trim()
      if (!ip || ip.length > 64) {
        await guard.finalize(400)
        return Response.json({ error: 'Valid IP address is required.' }, { status: 400 })
      }
      const current = await getRuntimeBlocklist()
      const updated = await updateRuntimeBlocklist([...current, ip])
      await guard.finalize(200)
      return Response.json({ runtimeBlockedIps: updated })
    }

    if (action === 'unblock_ip') {
      const ip = String(body.ip || '').trim()
      const current = await getRuntimeBlocklist()
      const updated = await updateRuntimeBlocklist(current.filter((item) => item !== ip))
      await guard.finalize(200)
      return Response.json({ runtimeBlockedIps: updated })
    }

    if (action === 'toggle_attack_mode') {
      const result = await updateVercelFirewallAttackMode(Boolean(body.enabled))
      if (!result.ok) {
        await guard.finalize(result.status || 400)
        return Response.json({ error: result.error }, { status: result.status || 400 })
      }
      await guard.finalize(200)
      return Response.json({ ok: true, result: result.data })
    }

    await guard.finalize(400)
    return Response.json({ error: 'Unsupported firewall action.' }, { status: 400 })
  } catch (err) {
    console.error('Firewall POST error:', err)
    await guard.finalize(400)
    return Response.json({ error: 'Invalid firewall request.' }, { status: 400 })
  }
}
