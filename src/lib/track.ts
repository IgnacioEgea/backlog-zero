// Medición de uso anónima para el panel privado (#admin).
// - Sin cookies ni identificadores: el servidor solo suma contadores por día.
// - Respeta "Do Not Track" / Global Privacy Control.
// - El dueño puede excluir su navegador desde el panel.

export type Feature =
  | 'start' | 'demo' | 'steam' | 'steam_error' | 'manual'
  | 'recommend' | 'reroll' | 'mood' | 'hours' | 'playing'
  | 'library' | 'status' | 'edit'
  | 'stats' | 'lang'

const OWNER = 'backlog-zero:owner'
const SEEN = 'backlog-zero:seen'
const SESSION = 'backlog-zero:session'

const safe = <T,>(fn: () => T, fallback: T): T => {
  try {
    return fn()
  } catch {
    return fallback
  }
}

export const isOwner = () => safe(() => localStorage.getItem(OWNER) === '1', false)
export const setOwner = (on: boolean) => safe(() => (on ? localStorage.setItem(OWNER, '1') : localStorage.removeItem(OWNER)), undefined)

function enabled() {
  if (typeof window === 'undefined' || import.meta.env.DEV || import.meta.env.MODE === 'test') return false
  const n = navigator as Navigator & { globalPrivacyControl?: boolean }
  if (n.globalPrivacyControl || n.doNotTrack === '1') return false
  return !isOwner()
}

function send(body: object) {
  const data = JSON.stringify(body)
  if (!(navigator.sendBeacon?.('/api/track', new Blob([data], { type: 'application/json' })))) {
    fetch('/api/track', { method: 'POST', body: data, keepalive: true, headers: { 'content-type': 'application/json' } }).catch(() => {})
  }
}

// Qué funciones se han usado ya en esta sesión (pestaña): solo vive en sessionStorage.
let started = false
let used: Set<string>
const loadUsed = () => (used ??= new Set(safe(() => JSON.parse(sessionStorage.getItem(SESSION) ?? 'null')?.used ?? [], [])))
const saveUsed = () => safe(() => sessionStorage.setItem(SESSION, JSON.stringify({ used: [...used] })), undefined)

const START: Feature[] = ['demo', 'steam', 'manual']
const PASSIVE: Feature[] = ['recommend', 'library', 'stats'] // ver una pestaña no cuenta como interacción

/** Registra el uso de una función. `v` es un valor de una lista cerrada (p. ej. la apetencia elegida). */
export function track(f: Feature, v?: string) {
  if (!enabled()) return
  loadUsed()
  const first = !used.has(f)
  const engaged = !PASSIVE.includes(f) && !used.has('_engaged')
  used.add(f)
  if (engaged) used.add('_engaged')
  saveUsed()
  send({ e: 'f', f, v, first, engaged })
  if (START.includes(f)) track('start')
}

export const hoursBucket = (h: number) => (h <= 5 ? '1-5' : h <= 10 ? '6-10' : h <= 20 ? '11-20' : '21-30')

/** Abre la sesión y mide el tiempo activo (pestaña visible). Llamar una vez al arrancar. */
export function startSession(lang: string) {
  if (started || !enabled()) return
  started = true
  const isNew = safe(() => sessionStorage.getItem(SESSION) === null, true)
  if (isNew) {
    const returning = safe(() => localStorage.getItem(SEEN) === '1', false)
    safe(() => localStorage.setItem(SEEN, '1'), undefined)
    safe(() => sessionStorage.setItem(SESSION, JSON.stringify({ used: [] })), undefined)
    let ref = ''
    try {
      const h = document.referrer ? new URL(document.referrer).hostname : ''
      ref = h && h !== location.hostname ? h : ''
    } catch {
      /* referrer ilegible */
    }
    send({ e: 'session', returning, dev: matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop', lang, ref })
  }

  let since = document.visibilityState === 'visible' ? performance.now() : null
  const flush = () => {
    if (since == null) return
    const s = (performance.now() - since) / 1000
    since = null
    if (s >= 1) send({ e: 'time', s: Math.round(s) })
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
    else since = performance.now()
  })
  window.addEventListener('pagehide', flush)
}
