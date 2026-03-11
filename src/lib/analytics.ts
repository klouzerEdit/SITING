const API = '/api/analytics'
const SESSION_KEY = 'klz_analytics_session'
const LAST_PATH_KEY = 'klz_analytics_last_path'

function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  let id = window.localStorage.getItem(SESSION_KEY)
  if (!id) {
    id = `s_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
    window.localStorage.setItem(SESSION_KEY, id)
  }
  return id
}

function getReferrer(): string {
  if (typeof document === 'undefined') return ''
  return document.referrer || ''
}

function send(type: string, payload: Record<string, unknown> = {}) {
  const path = typeof window !== 'undefined' ? window.location.pathname : '/'
  const body = {
    type,
    payload: { ...payload, path, referrer: getReferrer() },
    sessionId: getSessionId(),
    path,
    referrer: getReferrer(),
  }
  try {
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {})
  } catch {
    // ignore
  }
}

export function trackPageView(path: string) {
  if (typeof window !== 'undefined') {
    const last = window.sessionStorage.getItem(LAST_PATH_KEY)
    if (last && last !== path) send('exit', { fromPath: last })
    window.sessionStorage.setItem(LAST_PATH_KEY, path)
  }
  send('pageview', { path, referrer: getReferrer() })
}

export function trackClick(label: string, path?: string, element?: string) {
  send('click', { label, path: path || (typeof window !== 'undefined' ? window.location.pathname : '/'), element })
}

export function trackEvent(name: string, data: Record<string, unknown> = {}) {
  send(name, data)
}
