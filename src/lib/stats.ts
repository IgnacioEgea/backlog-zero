import type { Game, Status } from './types'
import { remainingHours } from './recommend'

export function computeStats(games: Game[], weekly: number) {
  const backlog = games.filter((g) => g.status === 'pendiente' || g.status === 'jugando')
  const pendingHours = backlog.reduce((s, g) => s + (remainingHours(g) ?? 0), 0)
  const unknown = backlog.filter((g) => g.main == null && !g.endless).length
  const endless = backlog.filter((g) => g.endless).length
  const playedHours = games.reduce((s, g) => s + g.playedHours, 0)
  const weeks = weekly > 0 ? pendingHours / weekly : Infinity
  const years = weeks / 52

  const byStatus = (['pendiente', 'jugando', 'terminado', 'abandonado'] as Status[]).map((s) => ({
    status: s,
    count: games.filter((g) => g.status === s).length,
  }))

  const genreMap = new Map<string, { hours: number; count: number }>()
  for (const g of backlog.filter((x) => !x.endless)) {
    const e = genreMap.get(g.genre) ?? { hours: 0, count: 0 }
    e.hours += remainingHours(g) ?? 0
    e.count += 1
    genreMap.set(g.genre, e)
  }
  let byGenre = [...genreMap.entries()]
    .map(([genre, v]) => ({ genre, hours: Math.round(v.hours), count: v.count }))
    .sort((a, b) => b.hours - a.hours)
  if (byGenre.length > 9) {
    const rest = byGenre.slice(8)
    byGenre = [
      ...byGenre.slice(0, 8),
      { genre: 'Otros', hours: rest.reduce((s, r) => s + r.hours, 0), count: rest.reduce((s, r) => s + r.count, 0) },
    ]
  }

  const closed = games.filter((g) => g.status === 'terminado' || g.status === 'abandonado').length
  const finishRate = closed ? games.filter((g) => g.status === 'terminado').length / closed : 0
  const neverPlayed = games.filter((g) => g.status === 'pendiente' && g.playedHours === 0).length
  const biggest = [...backlog].sort((a, b) => (remainingHours(b) ?? 0) - (remainingHours(a) ?? 0)).slice(0, 5)

  return { endless, backlogCount: backlog.length - endless, pendingHours, unknown, playedHours, weeks, years, byStatus, byGenre, finishRate, closed, neverPlayed, biggest }
}

export function finishDate(weeks: number): Date | null {
  if (!isFinite(weeks)) return null
  const d = new Date(Date.now() + weeks * 7 * 86_400_000)
  return d
}
