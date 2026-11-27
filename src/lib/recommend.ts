import type { Game, Mood } from './types'
import type { I18nKey } from './i18n'

export interface Reason {
  key: I18nKey
  params?: Record<string, string | number>
  /** valores en horas que la UI formatea */
  hours?: Record<string, number>
  moods?: Mood[]
}

export interface Recommendation {
  game: Game
  score: number
  remaining: number
  headline: Reason
  reasons: Reason[]
}

/** Horas de historia que faltan. Si ya superó la media, asumimos que queda poco (10 %, mínimo 1 h). */
export const remainingHours = (g: Game) => {
  if (g.main == null || g.endless) return undefined
  const left = g.main - g.playedHours
  return left > 0 ? left : Math.max(1, Math.round(g.main * 0.1))
}

/**
 * Puntuación transparente: encaje con el tiempo disponible + encaje con lo que
 * apetece + pequeños empujones (ya empezado, lleva tiempo esperando).
 * `seed` introduce una variación mínima para "otra tirada".
 */
export function recommend(games: Game[], weekly: number, moods: Mood[], seed = 0): Recommendation[] {
  const rand = mulberry32(seed + 1)
  const candidates = games.filter((g) => (g.status === 'pendiente' || g.status === 'jugando') && (g.main != null || g.endless))

  const scored = candidates.map((g) => {
    const remaining = remainingHours(g) ?? 0
    const reasons: Reason[] = []
    let score = 0
    let headline: Reason

    // 1. Tiempo
    if (g.endless) {
      // Sin final: buenos para sesiones sueltas, pero no ayudan a vaciar el backlog.
      score += 0.5
      headline = { key: 'play.h.endless' }
      reasons.push({ key: 'play.r.endless' })
    } else if (remaining <= weekly) {
      score += 4 - (weekly - remaining) / Math.max(weekly, 1) // mejor cuanto más aprovecha la semana
      headline = { key: g.status === 'jugando' ? 'play.h.fitsPlaying' : 'play.h.fits' }
      reasons.push({ key: 'play.r.fits', hours: { r: remaining, w: weekly } })
    } else {
      const pct = Math.round((weekly / remaining) * 100)
      score += pct >= 30 ? 2 : pct >= 10 ? 0.5 : -1.5
      headline = { key: 'play.h.progress', params: { p: Math.min(pct, 99) } }
      reasons.push({ key: 'play.r.progress', params: { p: pct }, hours: { r: remaining, w: weekly } })
    }

    // 2. Apetencia
    const matched = moods.filter((m) => g.tags.includes(m))
    if (moods.length) {
      score += matched.length * 4 - (matched.length === 0 ? 3 : 0)
      if (matched.length) reasons.push({ key: 'play.r.mood', moods: matched })
    }

    // 3. Empujones
    if (g.status === 'jugando' && !g.endless) {
      score += 1.5
      reasons.push(
        g.main != null && g.playedHours >= g.main
          ? { key: 'play.r.overtime', hours: { h: g.playedHours } }
          : { key: 'play.r.started', hours: { h: g.playedHours } },
      )
    }
    const days = (Date.now() - new Date(g.addedAt).getTime()) / 86_400_000
    if (g.status === 'pendiente' && days > 180) {
      score += 0.75
      reasons.push(
        days > 730
          ? { key: 'play.r.waitingYears', params: { n: Math.floor(days / 365) } }
          : { key: 'play.r.waitingMonths', params: { n: Math.floor(days / 30) } },
      )
    }

    score += rand() * 1.2
    return { game: g, score, remaining, headline, reasons }
  })

  scored.sort((a, b) => b.score - a.score)

  // Variedad: evita repetir género si hay una alternativa casi igual de buena.
  const picks: Recommendation[] = []
  for (const r of scored) {
    if (picks.length === 3) break
    const repeats = picks.some((p) => p.game.genre === r.game.genre)
    const alt = scored.find((x) => !picks.includes(x) && x !== r && !picks.some((p) => p.game.genre === x.game.genre))
    if (repeats && alt && alt.score > r.score - 1.5) continue
    picks.push(r)
  }
  for (const r of scored) if (picks.length < 3 && !picks.includes(r)) picks.push(r)
  return picks
}

function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
