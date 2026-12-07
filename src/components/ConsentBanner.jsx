import { useEffect, useState } from 'react'
import { ShieldCheck, SlidersHorizontal, X } from 'lucide-react'
import {
  applyConsentIntegrations,
  getConsentPreferences,
  saveConsentPreferences,
} from '../lib/analytics'

export default function ConsentBanner({ hidden = false }) {
  const [visible, setVisible] = useState(false)
  const [customizing, setCustomizing] = useState(false)
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true)
  const [clarityEnabled, setClarityEnabled] = useState(true)

  useEffect(() => {
    const existing = getConsentPreferences()
    if (existing?.decided) {
      applyConsentIntegrations(existing)
      setAnalyticsEnabled(Boolean(existing.analytics))
      setClarityEnabled(Boolean(existing.clarity))
      setVisible(false)
    } else {
      setVisible(true)
    }

    const handleOpen = () => {
      const current = getConsentPreferences()
      if (current) {
        setAnalyticsEnabled(Boolean(current.analytics))
        setClarityEnabled(Boolean(current.clarity))
      }
      setCustomizing(true)
      setVisible(true)
    }

    window.addEventListener('arya-open-consent', handleOpen)
    return () => window.removeEventListener('arya-open-consent', handleOpen)
  }, [])

  if (hidden || !visible) return null

  const acceptAll = () => {
    const prefs = saveConsentPreferences({ analytics: true, clarity: true })
    applyConsentIntegrations(prefs)
    setVisible(false)
  }

  const essentialOnly = () => {
    const prefs = saveConsentPreferences({ analytics: false, clarity: false })
    applyConsentIntegrations(prefs)
    setVisible(false)
  }

  const saveCustom = () => {
    const prefs = saveConsentPreferences({
      analytics: analyticsEnabled,
      clarity: clarityEnabled,
    })
    applyConsentIntegrations(prefs)
    setVisible(false)
  }

  return (
    <aside
      aria-label="Privacy and telemetry preferences"
      className="fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-[#292929] bg-[#111111]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck size={15} className="text-white" />
          <p className="font-mono text-xs uppercase tracking-wider text-white">
            Telemetry & Privacy
          </p>
        </div>
        <button
          type="button"
          onClick={essentialOnly}
          aria-label="Dismiss and use essential only"
          className="rounded-md p-1 text-[#929292] transition-colors hover:text-white"
        >
          <X size={14} />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[#929292]">
        This portfolio supports privacy-respecting analytics (GA4) and UX heatmaps (Microsoft
        Clarity) with form inputs masked. Choose what to enable.
      </p>

      {customizing && (
        <div className="mt-3 space-y-2 rounded-xl border border-[#292929] bg-[#090909] p-3 text-xs">
          <label className="flex cursor-pointer items-center justify-between text-[#E5E5E5]">
            <span>Google Analytics 4 (Pageviews & Referrals)</span>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="accent-white"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-[#E5E5E5]">
            <span>Microsoft Clarity (Masked Heatmaps)</span>
            <input
              type="checkbox"
              checked={clarityEnabled}
              onChange={(e) => setClarityEnabled(e.target.checked)}
              className="accent-white"
            />
          </label>
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={acceptAll}
          className="rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#090909] transition-colors hover:bg-[#E5E5E5]"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={essentialOnly}
          className="rounded-full border border-[#292929] bg-[#151515] px-3.5 py-1.5 text-xs text-[#E5E5E5] transition-colors hover:border-[#525252]"
        >
          Essential Only
        </button>
        {customizing ? (
          <button
            type="button"
            onClick={saveCustom}
            className="ml-auto font-mono text-[11px] text-white underline underline-offset-4"
          >
            Save
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCustomizing(true)}
            className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] text-[#929292] hover:text-white"
          >
            <SlidersHorizontal size={11} />
            <span>Preferences</span>
          </button>
        )}
      </div>
    </aside>
  )
}
