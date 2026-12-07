import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals'
import ConsentBanner from './ConsentBanner'
import {
  applyConsentIntegrations,
  getConsentPreferences,
  reportWebVital,
  trackPageView,
} from '../lib/analytics'

export default function TelemetryBridge() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  // Capture real Core Web Vitals once on initial page load
  useEffect(() => {
    onLCP(reportWebVital)
    onINP(reportWebVital)
    onCLS(reportWebVital)
    onFCP(reportWebVital)
    onTTFB(reportWebVital)
  }, [])

  // Track SPA route changes and sync consented third-party tags
  useEffect(() => {
    if (isAdminRoute) return
    const prefs = getConsentPreferences()
    if (prefs?.decided) {
      applyConsentIntegrations(prefs)
    }
    trackPageView(location.pathname)
  }, [location.pathname, isAdminRoute])

  return (
    <>
      <Analytics
        beforeSend={(event) => {
          if (event?.url?.includes('/admin')) return null
          return event
        }}
      />
      <SpeedInsights
        beforeSend={(event) => {
          if (event?.url?.includes('/admin')) return null
          return event
        }}
      />
      <ConsentBanner hidden={isAdminRoute} />
    </>
  )
}
