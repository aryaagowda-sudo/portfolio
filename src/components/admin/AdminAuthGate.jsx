import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, KeyRound, Lock, ShieldAlert } from 'lucide-react'

export default function AdminAuthGate({ configured, onAuthenticated, theme }) {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Authentication failed.')
        return
      }
      onAuthenticated()
    } catch {
      setError('Unable to reach /api/admin/auth.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`flex min-h-screen flex-col items-center justify-center px-6 py-12 ${theme.page}`}>
      <div className={`w-full max-w-md rounded-2xl border p-7 ${theme.card}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${theme.badge}`}>
              <Lock size={16} />
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider opacity-70">
                ARYA. Ops Console
              </p>
              <h1 className="text-lg font-semibold">Admin Authentication</h1>
            </div>
          </div>

          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 font-mono text-xs ${theme.muted} hover:underline`}
          >
            <ArrowLeft size={12} />
            Site
          </Link>
        </div>

        {!configured ? (
          <div className={`mt-6 rounded-xl border p-4 text-xs leading-relaxed ${theme.surface}`}>
            <div className="flex items-center gap-2 font-medium">
              <ShieldAlert size={14} />
              <span>Admin credentials not configured</span>
            </div>
            <p className={`mt-2 ${theme.muted}`}>
              To unlock the Admin Monitoring Dashboard without hardcoded defaults, set these server
              environment variables in <code>.env.local</code> (local) and Vercel Project Settings
              (production):
            </p>
            <div className="mt-3 space-y-1 font-mono text-[11px]">
              <p>ADMIN_DASHBOARD_PASSWORD=&lt;min-8-char-secret&gt;</p>
              <p>ADMIN_SESSION_SECRET=&lt;random-32-byte-hex&gt;</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} data-clarity-mask="true" className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className={`mb-1.5 block font-mono text-xs ${theme.muted}`}>
                Dashboard Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter ADMIN_DASHBOARD_PASSWORD"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${theme.input}`}
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-opacity disabled:opacity-60 ${theme.primaryBtn}`}
            >
              <KeyRound size={14} />
              <span>{loading ? 'Verifying…' : 'Sign In to Console'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
