import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Cpu,
  Gauge,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Rocket,
  Server,
  Settings,
  Shield,
  Sun,
  Users,
  X,
} from 'lucide-react'
import AdminAuthGate from '../components/admin/AdminAuthGate'
import {
  ApiMonitoringSection,
  DeploymentsSection,
  OverviewSection,
  PerformanceSection,
  ResourceUsageSection,
  SecuritySection,
  SettingsSection,
  TrafficSourcesSection,
  UptimeSection,
  VisitorInsightsSection,
  WebsiteAnalyticsSection,
} from '../components/admin/AdminSections'

const NAV_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analytics', label: 'Website Analytics', icon: BarChart3 },
  { id: 'traffic', label: 'Traffic Sources', icon: Globe },
  { id: 'visitors', label: 'Visitor Insights', icon: Users },
  { id: 'performance', label: 'Performance Monitoring', icon: Gauge },
  { id: 'security', label: 'Security & Firewall', icon: Shield },
  { id: 'api', label: 'API Monitoring', icon: Server },
  { id: 'resources', label: 'Resource Usage', icon: Cpu },
  { id: 'uptime', label: 'Uptime Monitoring', icon: Activity },
  { id: 'deployments', label: 'Deployment History', icon: Rocket },
  { id: 'settings', label: 'Settings', icon: Settings },
]

function getThemeTokens(isDark) {
  if (isDark) {
    return {
      page: 'bg-[#090909] text-white',
      sidebar: 'border-[#292929] bg-[#0D0D0D]',
      card: 'border-[#292929] bg-[#141414]',
      surface: 'border-[#292929] bg-[#0F0F0F]',
      border: 'border-[#292929]',
      muted: 'text-[#929292]',
      badge: 'border-[#292929] bg-[#181818] text-[#E5E5E5]',
      input: 'border-[#292929] bg-[#090909] text-white placeholder-[#555555] focus:border-white',
      primaryBtn: 'bg-white text-[#090909] hover:bg-[#E5E5E5]',
      secondaryBtn: 'border-[#292929] bg-[#141414] text-white hover:border-[#525252]',
      navActive: 'bg-white text-[#090909] font-medium',
      navIdle: 'text-[#929292] hover:bg-[#171717] hover:text-white',
      barTrack: 'bg-[#222222]',
      barFill: 'bg-white',
    }
  }
  return {
    page: 'bg-[#FAFAFA] text-[#111111]',
    sidebar: 'border-[#E5E5E5] bg-white',
    card: 'border-[#E5E5E5] bg-white shadow-xs',
    surface: 'border-[#E5E5E5] bg-[#F5F5F5]',
    border: 'border-[#E5E5E5]',
    muted: 'text-[#666666]',
    badge: 'border-[#E5E5E5] bg-[#F5F5F5] text-[#222222]',
    input: 'border-[#D4D4D4] bg-white text-[#111111] placeholder-[#999999] focus:border-[#111111]',
    primaryBtn: 'bg-[#111111] text-white hover:bg-[#2A2A2A]',
    secondaryBtn: 'border-[#D4D4D4] bg-white text-[#111111] hover:bg-[#F5F5F5]',
    navActive: 'bg-[#111111] text-white font-medium',
    navIdle: 'text-[#555555] hover:bg-[#F0F0F0] hover:text-[#111111]',
    barTrack: 'bg-[#EAEAEA]',
    barFill: 'bg-[#111111]',
  }
}

export default function AdminDashboardPage() {
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem('arya_admin_theme') !== 'light'
    } catch {
      return true
    }
  })
  const [authState, setAuthState] = useState({ loading: true, configured: false, authenticated: false })
  const [activeTab, setActiveTab] = useState('overview')
  const [range, setRange] = useState('7d')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [overviewData, setOverviewData] = useState(null)
  const [firewallData, setFirewallData] = useState(null)
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState('')
  const [actionBusy, setActionBusy] = useState(false)

  const theme = getThemeTokens(isDark)

  useEffect(() => {
    document.title = 'Operations & Analytics Console | Arya Gowda'
  }, [])

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev
      try {
        localStorage.setItem('arya_admin_theme', next ? 'dark' : 'light')
      } catch {
        // ignore
      }
      return next
    })
  }

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth')
      const data = await res.json()
      setAuthState({
        loading: false,
        configured: Boolean(data.configured),
        authenticated: Boolean(data.authenticated),
      })
    } catch {
      setAuthState({ loading: false, configured: false, authenticated: false })
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const loadDashboardData = useCallback(async () => {
    if (!authState.authenticated) return
    setDataLoading(true)
    setDataError('')
    try {
      const [ovRes, fwRes] = await Promise.all([
        fetch(`/api/admin/overview?range=${encodeURIComponent(range)}`),
        fetch('/api/admin/firewall'),
      ])
      if (ovRes.status === 401 || fwRes.status === 401) {
        setAuthState((prev) => ({ ...prev, authenticated: false }))
        return
      }
      const [ovJson, fwJson] = await Promise.all([ovRes.json(), fwRes.json()])
      if (!ovRes.ok) throw new Error(ovJson.error || 'Failed to load overview')
      setOverviewData(ovJson)
      if (fwRes.ok) setFirewallData(fwJson)
    } catch (err) {
      setDataError(err.message || 'Unable to load monitoring telemetry.')
    } finally {
      setDataLoading(false)
    }
  }, [authState.authenticated, range])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  const handleFirewallAction = async (payload) => {
    setActionBusy(true)
    try {
      const res = await fetch('/api/admin/firewall', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Firewall update failed')
      await loadDashboardData()
    } catch (err) {
      setDataError(err.message)
    } finally {
      setActionBusy(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' })
    setOverviewData(null)
    setAuthState((prev) => ({ ...prev, authenticated: false }))
  }

  if (authState.loading) {
    return (
      <div className={`flex min-h-screen items-center justify-center font-mono text-xs ${theme.page}`}>
        Verifying session…
      </div>
    )
  }

  if (!authState.authenticated) {
    return (
      <AdminAuthGate
        configured={authState.configured}
        onAuthenticated={() => setAuthState({ loading: false, configured: true, authenticated: true })}
        theme={theme}
      />
    )
  }

  const activeNav = NAV_SECTIONS.find((s) => s.id === activeTab) || NAV_SECTIONS[0]

  const renderSection = () => {
    if (!overviewData) {
      return (
        <div className={`rounded-xl border p-8 text-center font-mono text-xs ${theme.card} ${theme.muted}`}>
          {dataLoading ? 'Fetching live monitoring data…' : 'No data loaded.'}
        </div>
      )
    }
    switch (activeTab) {
      case 'overview':
        return <OverviewSection data={overviewData} theme={theme} />
      case 'analytics':
        return <WebsiteAnalyticsSection data={overviewData} theme={theme} />
      case 'traffic':
        return <TrafficSourcesSection data={overviewData} theme={theme} />
      case 'visitors':
        return <VisitorInsightsSection data={overviewData} theme={theme} />
      case 'performance':
        return <PerformanceSection data={overviewData} theme={theme} />
      case 'security':
        return (
          <SecuritySection
            firewallData={firewallData}
            onAction={handleFirewallAction}
            actionBusy={actionBusy}
            theme={theme}
          />
        )
      case 'api':
        return <ApiMonitoringSection data={overviewData} theme={theme} />
      case 'resources':
        return <ResourceUsageSection data={overviewData} theme={theme} />
      case 'uptime':
        return <UptimeSection data={overviewData} theme={theme} />
      case 'deployments':
        return <DeploymentsSection data={overviewData} theme={theme} />
      case 'settings':
        return <SettingsSection data={overviewData} theme={theme} />
      default:
        return <OverviewSection data={overviewData} theme={theme} />
    }
  }

  return (
    <div className={`min-h-screen ${theme.page}`}>
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className={`hidden w-64 shrink-0 flex-col justify-between border-r p-4 lg:flex ${theme.sidebar}`}>
          <div>
            <div className="flex items-center justify-between px-2 pb-5">
              <div>
                <p className="text-sm font-semibold tracking-tight">ARYA. Console</p>
                <p className={`font-mono text-[10px] uppercase tracking-wider ${theme.muted}`}>
                  Observability & WAF
                </p>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-500" title="Live session" />
            </div>

            <nav aria-label="Admin sections" className="space-y-1">
              {NAV_SECTIONS.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                      isActive ? theme.navActive : theme.navIdle
                    }`}
                  >
                    <Icon size={14} />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>

          <div className={`space-y-2 border-t pt-4 ${theme.border}`}>
            <Link
              to="/"
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${theme.navIdle}`}
            >
              <ArrowLeft size={14} />
              <span>Back to Portfolio</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs ${theme.navIdle}`}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className={`sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b px-5 py-3.5 backdrop-blur-md ${theme.sidebar}`}>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle admin sidebar"
                className={`rounded-lg border p-2 lg:hidden ${theme.secondaryBtn}`}
              >
                {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
              </button>
              <div>
                <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                  {activeNav.label}
                </h1>
                {overviewData?.generatedAt && (
                  <p className={`font-mono text-[10px] ${theme.muted}`}>
                    Updated {new Date(overviewData.generatedAt).toLocaleTimeString()}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className={`flex rounded-lg border p-0.5 font-mono text-xs ${theme.surface}`}>
                {['24h', '7d', '30d'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      range === r ? theme.navActive : theme.muted
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={loadDashboardData}
                disabled={dataLoading}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs ${theme.secondaryBtn}`}
              >
                <RefreshCw size={12} className={dataLoading ? 'animate-spin' : ''} />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle light/dark mode"
                className={`rounded-lg border p-2 ${theme.secondaryBtn}`}
              >
                {isDark ? <Sun size={14} /> : <Moon size={14} />}
              </button>
            </div>
          </header>

          {/* Mobile Nav Drawer */}
          {mobileMenuOpen && (
            <div className={`border-b p-3 lg:hidden ${theme.sidebar}`}>
              <div className="grid grid-cols-2 gap-1.5">
                {NAV_SECTIONS.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id)
                        setMobileMenuOpen(false)
                      }}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs ${
                        activeTab === item.id ? theme.navActive : theme.navIdle
                      }`}
                    >
                      <Icon size={13} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  )
                })}
              </div>
              <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs">
                <Link to="/" className="inline-flex items-center gap-1.5">
                  <ArrowLeft size={13} /> Portfolio
                </Link>
                <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5">
                  <LogOut size={13} /> Sign Out
                </button>
              </div>
            </div>
          )}

          <main className="flex-1 p-5 sm:p-8">
            {dataError && (
              <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-400">
                {dataError}
              </div>
            )}
            {renderSection()}
          </main>
        </div>
      </div>
    </div>
  )
}
