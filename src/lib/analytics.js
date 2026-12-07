const CONSENT_STORAGE_KEY = 'arya_privacy_consent_v1'
const SESSION_STORAGE_KEY = 'arya_anon_session_v1'

let gaLoaded = false
let clarityLoaded = false

export function getConsentPreferences() {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function saveConsentPreferences({ analytics, clarity }) {
  const payload = {
    decided: true,
    analytics: Boolean(analytics),
    clarity: Boolean(clarity),
    updatedAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload))
    window.dispatchEvent(new CustomEvent('arya-consent-updated', { detail: payload }))
  } catch {
    // Ignore storage quota errors
  }
  return payload
}

function getAnonSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!id) {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
      sessionStorage.setItem(SESSION_STORAGE_KEY, id)
    }
    return id
  } catch {
    return null
  }
}

export function initGa4(measurementId) {
  if (!measurementId || gaLoaded || typeof window === 'undefined') return
  if (window.location.pathname.startsWith('/admin')) return

  gaLoaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', measurementId, {
    anonymize_ip: true,
    send_page_view: false,
  })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)
}

export function initClarity(projectId) {
  if (!projectId || clarityLoaded || typeof window === 'undefined') return
  if (window.location.pathname.startsWith('/admin')) return

  clarityLoaded = true
  ;(function (c, l, a, r, i, t, y) {
    c[a] =
      c[a] ||
      function () {
        ;(c[a].q = c[a].q || []).push(arguments)
      }
    t = l.createElement(r)
    t.async = 1
    t.src = `https://www.clarity.ms/tag/${encodeURIComponent(i)}`
    y = l.getElementsByTagName(r)[0]
    y.parentNode.insertBefore(t, y)
  })(window, document, 'clarity', 'script', projectId)

  if (typeof window.clarity === 'function') {
    window.clarity('consent', true)
  }
}

export function applyConsentIntegrations(prefs) {
  if (!prefs) return
  const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID
  const clarityId = import.meta.env.VITE_CLARITY_PROJECT_ID

  if (prefs.analytics && gaId) {
    initGa4(gaId)
  }
  if (prefs.clarity && clarityId) {
    initClarity(clarityId)
  } else if (!prefs.clarity && typeof window.clarity === 'function') {
    window.clarity('consent', false)
  }
}

function sendTelemetryBeacon(payload) {
  try {
    const json = JSON.stringify(payload)
    if (navigator.sendBeacon) {
      const blob = new Blob([json], { type: 'application/json' })
      navigator.sendBeacon('/api/telemetry', blob)
      return
    }
    fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: json,
      keepalive: true,
    }).catch(() => {})
  } catch {
    // Ignore telemetry delivery failures
  }
}

export function trackPageView(pathname) {
  if (!pathname || pathname.startsWith('/admin')) return
  const prefs = getConsentPreferences()
  const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID

  if (prefs?.analytics && gaId && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: pathname,
      page_title: document.title,
    })
  }

  if (prefs?.analytics) {
    let referrerHost = 'Direct'
    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer)
        if (refUrl.origin !== window.location.origin) {
          referrerHost = refUrl.hostname
        }
      } catch {
        referrerHost = 'Direct'
      }
    }

    sendTelemetryBeacon({
      type: 'pageview',
      path: pathname,
      referrer: referrerHost,
      sessionId: getAnonSessionId(),
    })
  }
}

export function trackConversionEvent(eventName, params = {}) {
  if (typeof window === 'undefined' || window.location.pathname.startsWith('/admin')) return
  const prefs = getConsentPreferences()
  const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID

  if (prefs?.analytics && gaId && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params)
  }

  if (prefs?.analytics) {
    sendTelemetryBeacon({
      type: 'event',
      path: window.location.pathname,
      eventName,
      sessionId: getAnonSessionId(),
    })
  }
}

export function reportWebVital(metric) {
  if (typeof window === 'undefined' || window.location.pathname.startsWith('/admin')) return
  sendTelemetryBeacon({
    type: 'vital',
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    path: window.location.pathname,
  })
}
