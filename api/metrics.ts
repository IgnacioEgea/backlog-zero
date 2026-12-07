// Función serverless de Vercel: devuelve los contadores diarios al panel privado (#admin).
// Protegida con la clave ADMIN_KEY (variable de entorno de Vercel).

// Sin imports locales: cada función de Vercel se empaqueta sola.

function redisEnv() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}

async function redis(cmds: string[][]) {
  const env = redisEnv()!
  const r = await fetch(`${env.url}/pipeline`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.token}`, 'content-type': 'application/json' },
    body: JSON.stringify(cmds),
  })
  if (!r.ok) throw new Error(`redis_${r.status}`)
  return (await r.json()) as { result: unknown }[]
}

const madridDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date())

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
}

/** Comparación en tiempo constante para no filtrar la clave por tiempos de respuesta. */
function sameKey(a: string, b: string) {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

export async function GET(request: Request) {
  const admin = process.env.ADMIN_KEY
  if (!admin) return json({ error: 'no_admin_key' }, 503)
  const given = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!sameKey(given, admin)) return json({ error: 'unauthorized' }, 401)
  if (!redisEnv()) return json({ error: 'no_store' }, 503)

  const n = Math.min(Math.max(Number(new URL(request.url).searchParams.get('days')) || 30, 1), 366)
  const today = new Date(`${madridDay()}T12:00:00Z`)
  const days = Array.from({ length: n }, (_, i) => new Date(today.getTime() - (n - 1 - i) * 864e5).toISOString().slice(0, 10))
  try {
    const res = await redis(days.map((d) => ['HGETALL', `bz:${d}`]))
    return json({
      days: days.map((date, i) => {
        const flat = (res[i]?.result as string[] | null) ?? []
        const data: Record<string, number> = {}
        for (let j = 0; j < flat.length; j += 2) data[flat[j]] = Number(flat[j + 1])
        return { date, data }
      }),
    })
  } catch {
    return json({ error: 'store_error' }, 502)
  }
}
