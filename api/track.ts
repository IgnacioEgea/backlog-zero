/// <reference types="node" />
// Función serverless de Vercel: recibe eventos anónimos de uso y los suma en contadores diarios.
// Privacidad: no se guardan IPs, cookies ni identificadores. Solo totales por día
// (p. ej. "sesiones: 14", "usan el recomendador: 9"). Los datos viven en Upstash Redis.

export const FEATURES = [
  'start', 'demo', 'steam', 'steam_error', 'manual', // empezar
  'recommend', 'reroll', 'mood', 'hours', 'playing', // recomendador
  'library', 'status', 'edit', // biblioteca
  'stats', 'lang', // estadísticas y otros
] as const
export type Feature = (typeof FEATURES)[number]

const VALUES: Partial<Record<Feature, RegExp>> = {
  mood: /^(corto|historia|relajado|coop|competitivo|reto)$/,
  hours: /^(1-5|6-10|11-20|21-30)$/,
  status: /^(pendiente|jugando|terminado|abandonado)$/,
  lang: /^(es|en)$/,
}

type Cmd = [string, ...(string | number)[]]
const TTL = 60 * 60 * 24 * 400 // ~13 meses

export function redisEnv() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}

/** Día y hora en Madrid, para que "hoy" coincida con el día de Nacho. */
export function madridNow(d = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  )
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) }
}

const refHost = (r: unknown) => {
  if (typeof r !== 'string' || !r) return 'direct'
  const h = r.toLowerCase().replace(/^www\./, '')
  return /^[a-z0-9.-]{1,60}$/.test(h) ? h : 'other'
}

/** Traduce un evento a incrementos de contadores. Devuelve null si el evento no es válido. */
export function toIncrements(ev: unknown, hour: number): Record<string, number> | null {
  if (!ev || typeof ev !== 'object') return null
  const e = ev as Record<string, unknown>
  if (e.e === 'session') {
    const out: Record<string, number> = { sessions: 1, [e.returning === true ? 'returning' : 'new']: 1, [`h:${hour}`]: 1 }
    out[`dev:${e.dev === 'mobile' ? 'mobile' : 'desktop'}`] = 1
    out[`lang:${e.lang === 'en' ? 'en' : 'es'}`] = 1
    out[`ref:${refHost(e.ref)}`] = 1
    return out
  }
  if (e.e === 'time') {
    const s = Math.round(Number(e.s))
    return Number.isFinite(s) && s > 0 ? { secs: Math.min(s, 1800) } : null
  }
  if (e.e === 'f') {
    const f = e.f as Feature
    if (!FEATURES.includes(f)) return null
    const out: Record<string, number> = { [`f:${f}`]: 1 }
    if (e.first === true) out[`u:${f}`] = 1
    if (e.engaged === true) out.engaged = 1
    const rule = VALUES[f]
    if (rule && typeof e.v === 'string' && rule.test(e.v)) out[`v:${f}:${e.v}`] = 1
    return out
  }
  return null
}

export async function redis(cmds: Cmd[]) {
  const env = redisEnv()
  if (!env) throw new Error('not_configured')
  const r = await fetch(`${env.url}/pipeline`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.token}`, 'content-type': 'application/json' },
    body: JSON.stringify(cmds),
  })
  if (!r.ok) throw new Error(`redis_${r.status}`)
  return (await r.json()) as { result: unknown }[]
}

export async function POST(request: Request) {
  if (!redisEnv()) return new Response(null, { status: 204 })
  let body: unknown
  try {
    const text = await request.text()
    if (text.length > 2048) return new Response(null, { status: 413 })
    body = JSON.parse(text)
  } catch {
    return new Response(null, { status: 400 })
  }
  const { day, hour } = madridNow()
  const inc = toIncrements(body, hour)
  if (!inc) return new Response(null, { status: 400 })
  const key = `bz:${day}`
  const cmds: Cmd[] = Object.entries(inc).map(([f, n]) => ['HINCRBY', key, f, n])
  cmds.push(['EXPIRE', key, TTL])
  try {
    await redis(cmds)
  } catch {
    return new Response(null, { status: 502 })
  }
  return new Response(null, { status: 204 })
}
