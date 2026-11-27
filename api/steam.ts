// Función serverless de Vercel: importa la biblioteca pública de un perfil de Steam.
// La clave vive en la variable de entorno STEAM_API_KEY y nunca llega al navegador.

const API = 'https://api.steampowered.com'

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 's-maxage=300' },
  })
}

async function resolveSteamId(input: string, key: string): Promise<string | null> {
  const s = input.trim()
  const idMatch = s.match(/(?:profiles\/)?(\d{17})/)
  if (idMatch) return idMatch[1]
  const vanity = s.match(/id\/([^/?#]+)/)?.[1] ?? s.replace(/\/+$/, '')
  if (!/^[\w-]{2,32}$/.test(vanity)) return null
  const r = await fetch(`${API}/ISteamUser/ResolveVanityURL/v1/?key=${key}&vanityurl=${encodeURIComponent(vanity)}`)
  const d = (await r.json()) as { response?: { success: number; steamid?: string } }
  return d.response?.success === 1 ? d.response.steamid ?? null : null
}

export async function GET(request: Request) {
  const key = process.env.STEAM_API_KEY
  if (!key) return json({ error: 'not_configured' }, 503)

  const profile = new URL(request.url).searchParams.get('profile') ?? ''
  if (!profile) return json({ error: 'missing_profile' }, 400)

  try {
    const steamid = await resolveSteamId(profile, key)
    if (!steamid) return json({ error: 'profile_not_found' }, 404)

    const r = await fetch(
      `${API}/IPlayerService/GetOwnedGames/v1/?key=${key}&steamid=${steamid}&include_appinfo=1&include_played_free_games=1&format=json`,
    )
    if (!r.ok) return json({ error: 'steam_unavailable' }, 502)
    const d = (await r.json()) as {
      response?: { game_count?: number; games?: { appid: number; name: string; playtime_forever: number; rtime_last_played?: number }[] }
    }
    const games = d.response?.games
    if (!games) return json({ error: 'private_profile' }, 403)

    return json({
      steamid,
      games: games.map((g) => ({
        appid: g.appid,
        name: g.name,
        hours: Math.round((g.playtime_forever / 60) * 10) / 10,
        lastPlayed: g.rtime_last_played ? g.rtime_last_played * 1000 : null,
      })),
    })
  } catch {
    return json({ error: 'steam_unavailable' }, 502)
  }
}
