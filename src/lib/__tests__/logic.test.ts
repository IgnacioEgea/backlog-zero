import { describe, expect, it } from 'vitest'
import { recommend, remainingHours } from '../recommend'
import { computeStats } from '../stats'
import type { Game } from '../types'

const base = (p: Partial<Game>): Game => ({
  id: p.title ?? 'x',
  title: 'x',
  genre: 'Aventura',
  main: 10,
  complete: 20,
  tags: [],
  status: 'pendiente',
  playedHours: 0,
  addedAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  source: 'manual',
  ...p,
})

describe('remainingHours', () => {
  it('resta lo jugado a la historia principal', () => {
    expect(remainingHours(base({ main: 10, playedHours: 4 }))).toBe(6)
  })
  it('si ya superó la media, deja un 10 % (mínimo 1 h)', () => {
    expect(remainingHours(base({ main: 50, playedHours: 60 }))).toBe(5)
    expect(remainingHours(base({ main: 5, playedHours: 9 }))).toBe(1)
  })
  it('sin duración o sin final devuelve undefined', () => {
    expect(remainingHours(base({ main: undefined }))).toBeUndefined()
    expect(remainingHours(base({ endless: true }))).toBeUndefined()
  })
})

describe('recommend', () => {
  const lib = [
    base({ title: 'Corto', genre: 'Puzle', main: 4, tags: ['corto', 'relajado'] }),
    base({ title: 'Largo', genre: 'RPG', main: 80, tags: ['historia'] }),
    base({ title: 'Medio', genre: 'Acción', main: 12, tags: ['reto'] }),
    base({ title: 'Terminado', status: 'terminado', main: 3 }),
    base({ title: 'Sin duración', main: undefined }),
  ]

  it('devuelve 3 juegos y nunca uno terminado o sin duración', () => {
    const r = recommend(lib, 5, [])
    expect(r).toHaveLength(3)
    expect(r.map((x) => x.game.title)).not.toContain('Terminado')
    expect(r.map((x) => x.game.title)).not.toContain('Sin duración')
  })

  it('prioriza lo que cabe en el tiempo disponible', () => {
    expect(recommend(lib, 5, [])[0].game.title).toBe('Corto')
  })

  it('la apetencia pesa más que el tiempo', () => {
    expect(recommend(lib, 5, ['historia'])[0].game.title).toBe('Largo')
  })

  it('cada recomendación trae explicación', () => {
    for (const r of recommend(lib, 5, ['relajado'])) expect(r.reasons.length).toBeGreaterThan(0)
  })

  it('es determinista para la misma tirada', () => {
    const a = recommend(lib, 8, []).map((x) => x.game.id)
    const b = recommend(lib, 8, []).map((x) => x.game.id)
    expect(a).toEqual(b)
  })
})

describe('computeStats', () => {
  it('calcula horas pendientes y años al ritmo dado', () => {
    const s = computeStats(
      [base({ main: 30 }), base({ main: 30, status: 'jugando', playedHours: 8 }), base({ main: 99, status: 'terminado' }), base({ endless: true, main: 100 })],
      1,
    )
    expect(s.pendingHours).toBe(52)
    expect(s.backlogCount).toBe(2)
    expect(s.endless).toBe(1)
    expect(s.years).toBeCloseTo(1, 5)
  })
})
