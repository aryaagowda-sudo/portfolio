import { useState } from 'react'
import { ExternalLink, Shield, ShieldCheck } from 'lucide-react'
import {
  BreakdownBarList,
  EmptyIntegrationCard,
  InteractiveAreaChart,
  MetricCard,
} from './AdminCharts'

function StatusPill({ label, tone = 'neutral', theme }) {
  const toneClass =
    tone === 'good'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
      : tone === 'warn'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-400'
        : tone === 'bad'
          ? 'border-red-500/40 bg-red-500/10 text-red-400'
          : theme.badge

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${toneClass}`}>
      {label}
    </span>
  )
}

export function OverviewSection({ data, theme }) {
  const { vercel, ga4, uptime, firstParty, apiMonitoring, securityConfig } = data
  const latestDeploy = vercel?.deployments?.[0]
  const vitalsGood = (firstParty?.vitals || []).filter((v) => v.rating === 'good').length
  const vitalsMeasured = (firstParty?.vitals || []).filter((v) => v.samples > 0).length

  const totalViews =
    vercel?.webAnalytics?.available
      ? vercel.webAnalytics.summary?.pageViews ?? firstParty.traffic.totalPageviews
      : ga4?.available
        ? ga4.summary.pageViews
        : firstParty.traffic.totalPageviews

  const totalVisitors =
    vercel?.webAnalytics?.available
      ? vercel.webAnalytics.summary?.visitors ?? firstParty.traffic.uniqueSessions
      : ga4?.available
        ? ga4.summary.activeUsers
        : firstParty.traffic.uniqueSessions

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Page Views"
          value={totalViews}
          badge={vercel?.webAnalytics?.available ? 'Vercel' : ga4?.available ? 'GA4' : '1st-Party'}
          subtext={`Selected window: ${data.range}`}
          theme={theme}
        />
        <MetricCard
          label="Unique Visitors / Sessions"
          value={totalVisitors}
          badge="Real Data"
          subtext="Zero fabricated counts"
          theme={theme}
        />
        <MetricCard
          label="Live HTTP Probe"
          value={uptime?.liveProbe?.available ? `${uptime.liveProbe.responseTimeMs} ms` : '—'}
          badge={uptime?.liveProbe?.ok ? `HTTP ${uptime.liveProbe.status}` : 'Offline'}
          subtext={uptime?.liveProbe?.url || 'Current origin'}
          theme={theme}
        />
        <MetricCard
          label="Security Mode"
          value={securityConfig?.mode?.toUpperCase()}
          badge={`${apiMonitoring?.totalRecorded ?? 0} API reqs`}
          subtext={`${apiMonitoring?.monitoredRiskCount ?? 0} flagged · ${apiMonitoring?.blockedCount ?? 0} blocked`}
          theme={theme}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={`rounded-xl border p-5 lg:col-span-8 ${theme.card}`}>
          <h3 className="mb-3 text-sm font-medium">Traffic Trend ({data.range})</h3>
          <InteractiveAreaChart
            data={
              vercel?.webAnalytics?.available && Array.isArray(vercel.webAnalytics.timeseries)
                ? vercel.webAnalytics.timeseries.map((p) => ({
                    date: String(p.key || p.date || '').slice(0, 10),
                    pageviews: Number(p.total || p.pageViews || p.devices || 0),
                  }))
                : firstParty.traffic.timeseries
            }
            emptyText="No consented pageviews recorded yet in this environment. Browse public pages after accepting analytics to populate real time-series points."
            theme={theme}
          />
        </div>

        <div className={`space-y-4 rounded-xl border p-5 lg:col-span-4 ${theme.card}`}>
          <h3 className="text-sm font-medium">Integration Health</h3>
          <div className="space-y-2.5 text-xs">
            {[
              { name: 'Vercel Web Analytics SDK', ok: data.publicTracking.vercelAnalyticsInstalled },
              { name: 'Vercel Speed Insights SDK', ok: data.publicTracking.vercelSpeedInsightsInstalled },
              { name: 'Vercel REST API Token', ok: vercel?.configured },
              { name: 'Google Analytics 4 Tag', ok: data.publicTracking.ga4MeasurementIdConfigured },
              { name: 'Microsoft Clarity Tag', ok: data.publicTracking.clarityProjectIdConfigured },
              { name: 'UptimeRobot API', ok: uptime?.configured },
            ].map((row) => (
              <div key={row.name} className="flex items-center justify-between">
                <span className={theme.muted}>{row.name}</span>
                <StatusPill
                  label={row.ok ? 'Connected' : 'Setup Needed'}
                  tone={row.ok ? 'good' : 'neutral'}
                  theme={theme}
                />
              </div>
            ))}
          </div>

          <div className={`border-t pt-3 text-xs ${theme.border}`}>
            <p className={theme.muted}>
              Core Web Vitals measured: <strong>{vitalsMeasured}/5</strong> ({vitalsGood} Good)
            </p>
            {latestDeploy && (
              <p className={`mt-1 truncate ${theme.muted}`}>
                Latest deploy: <strong>{latestDeploy.state}</strong> ({latestDeploy.commitSha || latestDeploy.id})
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function WebsiteAnalyticsSection({ data, theme }) {
  const { vercel, ga4, firstParty } = data

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          label="1st-Party Pageviews"
          value={firstParty.traffic.totalPageviews}
          badge="Consented"
          subtext="Collected via /api/telemetry"
          theme={theme}
        />
        <MetricCard
          label="1st-Party Sessions"
          value={firstParty.traffic.uniqueSessions}
          subtext={`${firstParty.traffic.totalEvents} conversion events`}
          theme={theme}
        />
        <MetricCard
          label="GA4 Engagement Rate"
          value={ga4?.available ? `${ga4.summary.engagementRate}%` : '—'}
          badge={ga4?.available ? 'GA4 Data API' : 'Not Connected'}
          subtext={ga4?.available ? `${ga4.summary.avgSessionDurationSec}s avg session` : 'Set GA4_* env vars'}
          theme={theme}
        />
      </div>

      {!vercel?.webAnalytics?.available && (
        <EmptyIntegrationCard
          title="Vercel Web Analytics REST API Status"
          message={
            vercel?.webAnalytics?.reason ||
            'Vercel Web Analytics SDK (<Analytics />) is active in production, while server-side API reads require VERCEL_TOKEN + VERCEL_PROJECT_ID and an eligible plan.'
          }
          requiredEnv={vercel?.configured ? [] : ['VERCEL_TOKEN', 'VERCEL_PROJECT_ID']}
          theme={theme}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={`rounded-xl border p-5 ${theme.card}`}>
          <h3 className="mb-4 text-sm font-medium">Most Visited Pages</h3>
          <BreakdownBarList
            items={
              vercel?.webAnalytics?.available && vercel.webAnalytics.topPages?.length > 0
                ? vercel.webAnalytics.topPages
                : ga4?.available && ga4.topPages?.length > 0
                  ? ga4.topPages
                  : firstParty.traffic.topPages
            }
            emptyText="No pageview paths recorded yet."
            theme={theme}
          />
        </div>

        <div className={`rounded-xl border p-5 ${theme.card}`}>
          <h3 className="mb-4 text-sm font-medium">Tracked Conversion Events</h3>
          {firstParty.traffic.recentEvents?.length > 0 ? (
            <div className="space-y-2 text-xs">
              {firstParty.traffic.recentEvents.map((ev, idx) => (
                <div
                  key={`${ev.timestamp}-${idx}`}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 ${theme.surface}`}
                >
                  <span className="font-mono font-medium">{ev.eventName}</span>
                  <span className={theme.muted}>
                    {ev.path} · {new Date(ev.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className={`py-4 text-xs ${theme.muted}`}>
              No conversion events yet (case_study_open, github_click, contact_copy, enquiry_submit).
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export function TrafficSourcesSection({ data, theme }) {
  const { vercel, ga4, firstParty } = data
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className={`rounded-xl border p-5 ${theme.card}`}>
        <h3 className="mb-4 text-sm font-medium">Referrers (Vercel / First-Party)</h3>
        <BreakdownBarList
          items={
            vercel?.webAnalytics?.available && vercel.webAnalytics.referrers?.length > 0
              ? vercel.webAnalytics.referrers
              : firstParty.traffic.referrers
          }
          emptyText="No external referrers recorded yet."
          theme={theme}
        />
      </div>

      <div className={`rounded-xl border p-5 ${theme.card}`}>
        <h3 className="mb-4 text-sm font-medium">GA4 Traffic Acquisition</h3>
        {ga4?.available ? (
          <BreakdownBarList
            items={ga4.sources}
            emptyText="No GA4 traffic acquisition rows returned for this range."
            theme={theme}
          />
        ) : (
          <EmptyIntegrationCard
            title="Google Analytics 4 Data API"
            message={
              ga4?.error ||
              'Configure GA4 service account credentials on the server to display GA4 acquisition channels here.'
            }
            requiredEnv={['GA4_PROPERTY_ID', 'GA4_CLIENT_EMAIL', 'GA4_PRIVATE_KEY']}
            theme={theme}
          />
        )}
      </div>
    </div>
  )
}

export function VisitorInsightsSection({ data, theme }) {
  const { vercel, firstParty } = data
  const wa = vercel?.webAnalytics

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className={`rounded-xl border p-5 ${theme.card}`}>
          <h3 className="mb-4 text-sm font-medium">Countries / Regions</h3>
          <BreakdownBarList
            items={wa?.available && wa.countries?.length > 0 ? wa.countries : firstParty.traffic.countries}
            emptyText="No geo distribution samples yet (Vercel injects x-vercel-ip-country in production)."
            theme={theme}
          />
        </div>

        <div className={`rounded-xl border p-5 ${theme.card}`}>
          <h3 className="mb-4 text-sm font-medium">Devices</h3>
          <BreakdownBarList
            items={wa?.available && wa.devices?.length > 0 ? wa.devices : firstParty.traffic.devices}
            emptyText="No device samples recorded yet."
            theme={theme}
          />
        </div>

        <div className={`rounded-xl border p-5 ${theme.card}`}>
          <h3 className="mb-4 text-sm font-medium">Browsers</h3>
          <BreakdownBarList
            items={wa?.available && wa.browsers?.length > 0 ? wa.browsers : firstParty.traffic.browsers}
            emptyText="No browser samples recorded yet."
            theme={theme}
          />
        </div>
      </div>

      <div className={`rounded-xl border p-5 ${theme.card}`}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-medium">Microsoft Clarity Session Recordings & Heatmaps</h3>
            <p className={`mt-1 text-xs ${theme.muted}`}>
              Configured via <code>VITE_CLARITY_PROJECT_ID</code> with <code>data-clarity-mask="true"</code> on contact & admin inputs.
            </p>
          </div>
          <StatusPill
            label={data.publicTracking.clarityProjectIdConfigured ? 'Tag Active' : 'Not Configured'}
            tone={data.publicTracking.clarityProjectIdConfigured ? 'good' : 'neutral'}
            theme={theme}
          />
        </div>
      </div>
    </div>
  )
}

export function PerformanceSection({ data, theme }) {
  const vitals = data.firstParty?.vitals || []
  const needsWork = vitals.filter((v) => v.rating === 'needs-improvement' || v.rating === 'poor')

  const ratingTone = (rating) => {
    if (rating === 'good') return 'good'
    if (rating === 'needs-improvement') return 'warn'
    if (rating === 'poor') return 'bad'
    return 'neutral'
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {vitals.map((v) => (
          <div key={v.metric} className={`rounded-xl border p-4 ${theme.card}`}>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium">{v.metric}</span>
              <StatusPill label={v.rating} tone={ratingTone(v.rating)} theme={theme} />
            </div>
            <p className="mt-3 text-2xl font-semibold">
              {v.p75 !== null ? `${v.p75}${v.unit}` : '—'}
            </p>
            <p className={`mt-1 text-[11px] ${theme.muted}`}>
              p75 · {v.samples} sample{v.samples === 1 ? '' : 's'} (Good ≤ {v.goodThreshold}
              {v.unit})
            </p>
          </div>
        ))}
      </div>

      <div className={`rounded-xl border p-5 ${theme.card}`}>
        <h3 className="text-sm font-medium">Optimization Diagnostics</h3>
        {needsWork.length > 0 ? (
          <ul className="mt-3 space-y-2 text-xs">
            {needsWork.map((item) => (
              <li key={item.metric} className={`rounded-lg border p-3 ${theme.surface}`}>
                <strong>{item.metric}</strong> is currently <strong>{item.p75}{item.unit}</strong> ({item.rating}). Target ≤ {item.goodThreshold}{item.unit}. Inspect largest render blocks, font preloads, or heavy JS execution on that route.
              </li>
            ))}
          </ul>
        ) : (
          <p className={`mt-2 text-xs ${theme.muted}`}>
            {vitals.some((v) => v.samples > 0)
              ? 'All measured Core Web Vitals are within Google Good thresholds. Vercel <SpeedInsights /> is also active in production.'
              : 'No browser Web Vitals samples collected yet. Visit public pages (/) to generate real LCP, INP, CLS, FCP, and TTFB measurements.'}
          </p>
        )}
      </div>
    </div>
  )
}

export function SecuritySection({ firewallData, onAction, actionBusy, theme }) {
  const [ipInput, setIpInput] = useState('')
  const appSec = firewallData?.appSecurity
  const waf = firewallData?.vercelWaf

  const handleBlockIp = async (e) => {
    e.preventDefault()
    if (!ipInput.trim()) return
    await onAction({ action: 'block_ip', ip: ipInput.trim() })
    setIpInput('')
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          label="App Security Mode"
          value={appSec?.mode?.toUpperCase() || 'MONITOR'}
          badge="env: SECURITY_MODE"
          subtext="Monitor logs suspicious probes without false-positive blocks"
          theme={theme}
        />
        <MetricCard
          label="API Rate Limits"
          value={`${appSec?.limits?.api || 60} req/${appSec?.windowSec || 60}s`}
          subtext={`Auth: ${appSec?.limits?.auth || 10} · Telemetry: ${appSec?.limits?.telemetry || 30}`}
          theme={theme}
        />
        <MetricCard
          label="Blocked IPs"
          value={(appSec?.envBlockedIps?.length || 0) + (appSec?.runtimeBlockedIps?.length || 0)}
          subtext="Env + Runtime Cache blocklist"
          theme={theme}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={`rounded-xl border p-5 ${theme.card}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">IP Blocklist Management</h3>
            <Shield size={15} className={theme.muted} />
          </div>
          <form onSubmit={handleBlockIp} className="mt-4 flex gap-2">
            <input
              type="text"
              placeholder="Enter IPv4 or IPv6 to block"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
              className={`flex-1 rounded-lg border px-3 py-2 font-mono text-xs focus:outline-none ${theme.input}`}
            />
            <button
              type="submit"
              disabled={actionBusy}
              className={`rounded-lg px-4 py-2 text-xs font-medium ${theme.primaryBtn}`}
            >
              Block IP
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {(appSec?.runtimeBlockedIps || []).length === 0 &&
            (appSec?.envBlockedIps || []).length === 0 ? (
              <p className={`text-xs ${theme.muted}`}>No manual IP blocks active.</p>
            ) : (
              <>
                {(appSec?.envBlockedIps || []).map((ip) => (
                  <div
                    key={`env-${ip}`}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs ${theme.surface}`}
                  >
                    <span>{ip}</span>
                    <span className={theme.muted}>ENV (read-only)</span>
                  </div>
                ))}
                {(appSec?.runtimeBlockedIps || []).map((ip) => (
                  <div
                    key={`rt-${ip}`}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs ${theme.surface}`}
                  >
                    <span>{ip}</span>
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => onAction({ action: 'unblock_ip', ip })}
                      className="text-red-400 hover:underline"
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        <div className={`rounded-xl border p-5 ${theme.card}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Vercel Platform Firewall (WAF)</h3>
            <ShieldCheck size={15} className={theme.muted} />
          </div>
          {waf?.available ? (
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className={theme.muted}>Firewall Enabled</span>
                <StatusPill
                  label={waf.firewall?.firewallEnabled ? 'Active' : 'Default DDoS'}
                  tone="good"
                  theme={theme}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className={theme.muted}>Custom WAF Rules</span>
                <span className="font-mono">{waf.firewall?.rules?.length ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={theme.muted}>Vercel IP Blocks</span>
                <span className="font-mono">{waf.firewall?.ips?.length ?? 0}</span>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => onAction({ action: 'toggle_attack_mode', enabled: true })}
                  className={`rounded-lg border px-3 py-1.5 text-xs ${theme.secondaryBtn}`}
                >
                  Enable Attack Mode
                </button>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => onAction({ action: 'toggle_attack_mode', enabled: false })}
                  className={`rounded-lg border px-3 py-1.5 text-xs ${theme.secondaryBtn}`}
                >
                  Disable Attack Mode
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <EmptyIntegrationCard
                title="Vercel WAF Config"
                message={waf?.error || 'Set VERCEL_TOKEN and VERCEL_PROJECT_ID to inspect & manage platform WAF rules.'}
                requiredEnv={waf?.configured ? [] : ['VERCEL_TOKEN', 'VERCEL_PROJECT_ID']}
                theme={theme}
              />
            </div>
          )}
        </div>
      </div>

      <div className={`rounded-xl border p-5 ${theme.card}`}>
        <h3 className="mb-3 text-sm font-medium">Suspicious / Flagged Request Log</h3>
        {(appSec?.flaggedEvents || []).length === 0 ? (
          <p className={`text-xs ${theme.muted}`}>No suspicious probes or rate-limit triggers logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className={theme.muted}>
                <tr className={`border-b ${theme.border}`}>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Path</th>
                  <th className="py-2 pr-4">IP</th>
                  <th className="py-2 pr-4">Reason</th>
                  <th className="py-2">Outcome</th>
                </tr>
              </thead>
              <tbody>
                {appSec.flaggedEvents.map((ev) => (
                  <tr key={ev.id} className={`border-b ${theme.border}`}>
                    <td className="py-2 pr-4">{new Date(ev.timestamp).toLocaleTimeString()}</td>
                    <td className="py-2 pr-4">{ev.path}</td>
                    <td className="py-2 pr-4">{ev.ipMasked}</td>
                    <td className="py-2 pr-4">{ev.riskFlag}</td>
                    <td className="py-2">{ev.outcome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export function ApiMonitoringSection({ data, theme }) {
  const api = data.apiMonitoring || {}
  const reqs = api.recentRequests || []

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <MetricCard label="Recorded Requests" value={api.totalRecorded ?? 0} theme={theme} />
        <MetricCard
          label="Avg API Latency"
          value={api.avgLatencyMs !== null ? `${api.avgLatencyMs} ms` : '—'}
          theme={theme}
        />
        <MetricCard label="5xx Errors" value={api.errorCount ?? 0} theme={theme} />
        <MetricCard label="Flagged / Blocked" value={(api.monitoredRiskCount ?? 0) + (api.blockedCount ?? 0)} theme={theme} />
      </div>

      <div className={`rounded-xl border p-5 ${theme.card}`}>
        <h3 className="mb-3 text-sm font-medium">Recent Serverless API Invocations</h3>
        {reqs.length === 0 ? (
          <p className={`text-xs ${theme.muted}`}>No API invocations recorded in cache yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className={theme.muted}>
                <tr className={`border-b ${theme.border}`}>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Method</th>
                  <th className="py-2 pr-4">Endpoint</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Latency</th>
                  <th className="py-2">Rate Window</th>
                </tr>
              </thead>
              <tbody>
                {reqs.map((r) => (
                  <tr key={r.id} className={`border-b ${theme.border}`}>
                    <td className="py-2 pr-4">{new Date(r.timestamp).toLocaleTimeString()}</td>
                    <td className="py-2 pr-4">{r.method}</td>
                    <td className="py-2 pr-4">{r.path}</td>
                    <td className="py-2 pr-4">{r.status}</td>
                    <td className="py-2 pr-4">{r.durationMs} ms</td>
                    <td className="py-2">
                      {r.rateCount}/{r.rateLimit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export function ResourceUsageSection({ data, theme }) {
  const { vercel } = data
  const usage = vercel?.usage

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          label="Project Framework"
          value={vercel?.project?.framework || 'vite'}
          subtext={vercel?.project?.nodeVersion ? `Node ${vercel.project.nodeVersion}` : 'Serverless Node.js'}
          theme={theme}
        />
        <MetricCard
          label="Deployments (Window)"
          value={vercel?.deployments?.length ?? 0}
          subtext={vercel?.project?.name || 'Not linked'}
          theme={theme}
        />
        <MetricCard
          label="Serverless Endpoints"
          value="5 Functions"
          subtext="/health, /telemetry, /admin/*"
          theme={theme}
        />
      </div>

      {usage?.available ? (
        <div className={`rounded-xl border p-5 ${theme.card}`}>
          <h3 className="mb-3 text-sm font-medium">Vercel Resource Usage Payload</h3>
          <pre className={`overflow-x-auto rounded-lg border p-4 font-mono text-xs ${theme.surface}`}>
            {JSON.stringify(usage.data, null, 2)}
          </pre>
        </div>
      ) : (
        <EmptyIntegrationCard
          title="Vercel Resource & Billing Metrics"
          message={
            usage?.reason ||
            'Bandwidth, Serverless Function invocations, Edge requests, and Build usage require a scoped VERCEL_TOKEN and plan-supported Usage API access.'
          }
          requiredEnv={vercel?.configured ? [] : ['VERCEL_TOKEN', 'VERCEL_PROJECT_ID', 'VERCEL_TEAM_ID']}
          theme={theme}
        />
      )}
    </div>
  )
}

export function UptimeSection({ data, theme }) {
  const { uptime } = data
  const probe = uptime?.liveProbe

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          label="Live HTTP Status"
          value={probe?.available ? (probe.ok ? `UP (${probe.status})` : `ERR (${probe.status})`) : '—'}
          badge="Real-Time Probe"
          subtext={probe?.url}
          theme={theme}
        />
        <MetricCard
          label="Response Latency"
          value={probe?.available ? `${probe.responseTimeMs} ms` : '—'}
          subtext={probe?.checkedAt ? `Checked ${new Date(probe.checkedAt).toLocaleTimeString()}` : null}
          theme={theme}
        />
        <MetricCard
          label="UptimeRobot Monitors"
          value={uptime?.monitors?.length ?? 0}
          badge={uptime?.configured ? 'Connected' : 'Setup Needed'}
          theme={theme}
        />
      </div>

      {!uptime?.configured ? (
        <EmptyIntegrationCard
          title="UptimeRobot Monitor Feed"
          message="Live endpoint probing is active above. To pull historical 24h/7d/30d uptime ratios, downtime incidents, and alert contacts, configure your UptimeRobot Read-Only API key."
          requiredEnv={['UPTIMEROBOT_API_KEY', 'SITE_URL']}
          theme={theme}
        />
      ) : (
        <div className="space-y-4">
          {uptime.monitors.map((m) => (
            <div key={m.id} className={`rounded-xl border p-5 ${theme.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">{m.name}</h3>
                  <p className={`font-mono text-xs ${theme.muted}`}>{m.url}</p>
                </div>
                <StatusPill
                  label={m.statusLabel}
                  tone={m.statusCode === 2 ? 'good' : 'bad'}
                  theme={theme}
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MetricCard label="24h Uptime" value={m.uptime24h ? `${m.uptime24h}%` : '—'} theme={theme} />
                <MetricCard label="7d Uptime" value={m.uptime7d ? `${m.uptime7d}%` : '—'} theme={theme} />
                <MetricCard label="30d Uptime" value={m.uptime30d ? `${m.uptime30d}%` : '—'} theme={theme} />
                <MetricCard
                  label="Avg Response"
                  value={m.averageResponseMs ? `${m.averageResponseMs} ms` : '—'}
                  theme={theme}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function DeploymentsSection({ data, theme }) {
  const deployments = data.vercel?.deployments || []

  if (!data.vercel?.configured) {
    return (
      <EmptyIntegrationCard
        title="Vercel Deployment History"
        message="Connect your Vercel API token and project ID on the server to display real build logs, git commits, and deployment URLs."
        requiredEnv={['VERCEL_TOKEN', 'VERCEL_PROJECT_ID']}
        theme={theme}
      />
    )
  }

  return (
    <div className={`rounded-xl border p-5 ${theme.card}`}>
      <h3 className="mb-4 text-sm font-medium">Recent Vercel Deployments</h3>
      {deployments.length === 0 ? (
        <p className={`text-xs ${theme.muted}`}>
          {data.vercel?.deploymentsError || 'No deployments returned for this project.'}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className={theme.muted}>
              <tr className={`border-b ${theme.border}`}>
                <th className="py-2 pr-4">State</th>
                <th className="py-2 pr-4">Target</th>
                <th className="py-2 pr-4">Commit</th>
                <th className="py-2 pr-4">Build Time</th>
                <th className="py-2 pr-4">Created</th>
                <th className="py-2">URL</th>
              </tr>
            </thead>
            <tbody>
              {deployments.map((d) => (
                <tr key={d.id} className={`border-b ${theme.border}`}>
                  <td className="py-2.5 pr-4">
                    <StatusPill
                      label={d.state}
                      tone={d.state === 'READY' ? 'good' : d.state === 'ERROR' ? 'bad' : 'warn'}
                      theme={theme}
                    />
                  </td>
                  <td className="py-2.5 pr-4">{d.target}</td>
                  <td className="max-w-[240px] truncate py-2.5 pr-4">
                    {d.commitSha ? `${d.commitSha} · ${d.commitMessage || ''}` : d.id}
                  </td>
                  <td className="py-2.5 pr-4">
                    {d.buildDurationSec !== null ? `${d.buildDurationSec}s` : '—'}
                  </td>
                  <td className="py-2.5 pr-4">
                    {d.createdAt ? new Date(d.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="py-2.5">
                    {d.url && (
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 underline underline-offset-4"
                      >
                        Visit <ExternalLink size={11} />
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function SettingsSection({ data, theme }) {
  const checks = [
    { name: 'Admin Auth (ADMIN_DASHBOARD_PASSWORD)', active: true },
    { name: 'Vercel REST API (VERCEL_TOKEN + VERCEL_PROJECT_ID)', active: data.vercel?.configured },
    { name: 'GA4 Browser Tag (VITE_GA_MEASUREMENT_ID)', active: data.publicTracking?.ga4MeasurementIdConfigured },
    { name: 'GA4 Data API (GA4_PROPERTY_ID + Service Account)', active: data.ga4?.configured },
    { name: 'Microsoft Clarity (VITE_CLARITY_PROJECT_ID)', active: data.publicTracking?.clarityProjectIdConfigured },
    { name: 'UptimeRobot (UPTIMEROBOT_API_KEY)', active: data.uptime?.configured },
  ]

  return (
    <div className="space-y-6">
      <div className={`rounded-xl border p-5 ${theme.card}`}>
        <h3 className="text-sm font-medium">Environment Integration Checklist</h3>
        <p className={`mt-1 text-xs ${theme.muted}`}>
          Secrets remain strictly on the server (<code>api/</code>) and are never bundled into frontend JavaScript.
        </p>

        <div className="mt-4 space-y-2.5">
          {checks.map((c) => (
            <div
              key={c.name}
              className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs ${theme.surface}`}
            >
              <span className="font-mono">{c.name}</span>
              <StatusPill
                label={c.active ? 'Configured' : 'Missing'}
                tone={c.active ? 'good' : 'neutral'}
                theme={theme}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
