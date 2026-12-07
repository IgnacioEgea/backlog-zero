// Cálculo de KPIs para el panel privado a partir de los contadores diarios de /api/metrics.

export interface Day {
  date: string
  data: Record<string, number>
}

const sumKey = (days: Day[], k: string) => days.reduce((a, d) => a + (d.data[k] ?? 0), 0)

/** Suma todos los campos con un prefijo (p. ej. "dev:") y los devuelve ordenados de mayor a menor. */
function breakdown(days: Day[], prefix: string) {
  const acc: Record<string, number> = {}
  for (const d of days) for (const [k, v] of Object.entries(d.data)) if (k.startsWith(prefix)) acc[k.slice(prefix.length)] = (acc[k.slice(prefix.length)] ?? 0) + v
  return Object.entries(acc)
    .map(([key, n]) => ({ key, n }))
    .sort((a, b) => b.n - a.n)
}

const ratio = (a: number, b: number) => (b ? a / b : 0)

export const FEATURE_GROUPS = {
  start: ['demo', 'steam', 'manual'],
  usage: ['recommend', 'mood', 'hours', 'reroll', 'playing', 'library', 'status', 'edit', 'stats', 'lang'],
} as const

export function summarize(days: Day[]) {
  const sessions = sumKey(days, 'sessions')
  const secs = sumKey(days, 'secs')
  const engaged = sumKey(days, 'engaged')
  const returning = sumKey(days, 'returning')
  const usedBy = (f: string) => sumKey(days, `u:${f}`)

  return {
    sessions,
    newSessions: sumKey(days, 'new'),
    returning,
    avgSecs: ratio(secs, sessions),
    engagedRate: ratio(engaged, sessions),
    returningRate: ratio(returning, sessions),
    series: days.map((d) => ({ date: d.date, sessions: d.data.sessions ?? 0, engaged: d.data.engaged ?? 0 })),
    funnel: [
      { key: 'sessions', n: sessions },
      { key: 'recommend', n: usedBy('recommend') },
      { key: 'engaged', n: engaged },
      { key: 'stats', n: usedBy('stats') },
    ],
    starts: FEATURE_GROUPS.start.map((f) => ({ key: f, n: usedBy(f) })),
    steamErrors: sumKey(days, 'f:steam_error'),
    features: FEATURE_GROUPS.usage
      .map((f) => ({ key: f, sessions: usedBy(f), uses: sumKey(days, `f:${f}`), pct: ratio(usedBy(f), sessions) }))
      .sort((a, b) => b.sessions - a.sessions),
    hours: Array.from({ length: 24 }, (_, h) => ({ h, n: sumKey(days, `h:${h}`) })),
    devices: breakdown(days, 'dev:'),
    langs: breakdown(days, 'lang:'),
    refs: breakdown(days, 'ref:'),
    moods: breakdown(days, 'v:mood:'),
    weekly: breakdown(days, 'v:hours:'),
  }
}

export type Summary = ReturnType<typeof summarize>

/** Variación relativa entre dos periodos; null si no hay base para comparar. */
export const delta = (now: number, before: number) => (before > 0 ? (now - before) / before : null)

/** Datos sintéticos (deterministas) para enseñar el panel sin clave, p. ej. en el portfolio. */
export function sampleDays(n: number, end = new Date()): Day[] {
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const pois = (l: number) => Math.max(0, Math.round(l + (rnd() - 0.5) * 2 * Math.sqrt(l)))
  const out: Day[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(end.getTime() - i * 864e5)
    const dow = d.getUTCDay()
    const launch = i < 21 ? 2.2 * Math.exp(-(20 - i) / 5) : 0 // pico tras publicarlo en LinkedIn
    const s = pois((dow === 0 || dow === 6 ? 26 : 18) * (1 + (n - i) / n / 2) * (1 + launch))
    const share = (p: number) => Math.round(s * p * (0.85 + rnd() * 0.3))
    const data: Record<string, number> = { sessions: s }
    data.returning = share(0.24)
    data.new = s - data.returning
    data.engaged = share(0.62)
    data.secs = Math.round(s * (150 + rnd() * 90))
    data['dev:mobile'] = share(0.41)
    data['dev:desktop'] = s - data['dev:mobile']
    data['lang:es'] = share(0.68)
    data['lang:en'] = s - data['lang:es']
    const refs = { direct: 0.38, 'linkedin.com': 0.27 + launch / 10, 'github.com': 0.14, 'google.com': 0.12, 't.co': 0.05 }
    for (const [k, p] of Object.entries(refs)) data[`ref:${k}`] = share(p)
    const used = { recommend: 0.78, demo: 0.52, steam: 0.09, manual: 0.11, mood: 0.47, hours: 0.39, reroll: 0.28, playing: 0.12, library: 0.44, status: 0.18, edit: 0.07, stats: 0.36, lang: 0.06 }
    for (const [k, p] of Object.entries(used)) {
      data[`u:${k}`] = share(p)
      data[`f:${k}`] = Math.round(data[`u:${k}`] * (1 + rnd() * 1.6))
    }
    data['f:steam_error'] = share(0.03)
    for (const [k, p] of Object.entries({ corto: 0.34, historia: 0.29, relajado: 0.22, coop: 0.12, reto: 0.1, competitivo: 0.05 })) data[`v:mood:${k}`] = share(p)
    for (const [k, p] of Object.entries({ '1-5': 0.18, '6-10': 0.21, '11-20': 0.1, '21-30': 0.03 })) data[`v:hours:${k}`] = share(p)
    for (let h = 0; h < 24; h++) {
      const w = Math.exp(-((h - 22) ** 2) / 10) + 0.8 * Math.exp(-((h - 14) ** 2) / 6) + 0.05
      data[`h:${h}`] = Math.round((s * w) / 6.2)
    }
    out.push({ date: d.toISOString().slice(0, 10), data })
  }
  return out
}
