import { describe, expect, it } from 'vitest'
import { toIncrements, madridNow } from '../../../api/track'
import { delta, sampleDays, summarize, type Day } from '../metrics'

describe('api/track: validación de eventos', () => {
  it('convierte una sesión en contadores sin datos personales', () => {
    expect(toIncrements({ e: 'session', returning: true, dev: 'mobile', lang: 'en', ref: 'www.LinkedIn.com' }, 21)).toEqual({
      sessions: 1,
      returning: 1,
      'h:21': 1,
      'dev:mobile': 1,
      'lang:en': 1,
      'ref:linkedin.com': 1,
    })
  })
  it('acepta funciones conocidas y solo valores de lista cerrada', () => {
    expect(toIncrements({ e: 'f', f: 'mood', v: 'coop', first: true, engaged: true }, 0)).toEqual({ 'f:mood': 1, 'u:mood': 1, engaged: 1, 'v:mood:coop': 1 })
    expect(toIncrements({ e: 'f', f: 'mood', v: 'mi email' }, 0)).toEqual({ 'f:mood': 1 })
    expect(toIncrements({ e: 'f', f: 'hack' }, 0)).toBeNull()
  })
  it('limita el tiempo y descarta basura', () => {
    expect(toIncrements({ e: 'time', s: 99999 }, 0)).toEqual({ secs: 1800 })
    expect(toIncrements({ e: 'time', s: 'x' }, 0)).toBeNull()
    expect(toIncrements('nope', 0)).toBeNull()
    expect(toIncrements({ e: 'session', ref: 'a b<script>' }, 0)?.['ref:other']).toBe(1)
  })
  it('usa la hora de Madrid', () => {
    expect(madridNow(new Date('2026-07-01T22:30:00Z'))).toEqual({ day: '2026-07-02', hour: 0 })
  })
})

describe('KPIs del panel', () => {
  const days: Day[] = [
    { date: '2026-12-01', data: { sessions: 10, returning: 2, new: 8, secs: 1200, engaged: 6, 'u:recommend': 8, 'f:recommend': 9, 'u:stats': 3, 'dev:mobile': 4, 'dev:desktop': 6 } },
    { date: '2026-12-02', data: { sessions: 10, returning: 4, new: 6, secs: 1800, engaged: 4, 'u:recommend': 7, 'u:stats': 1, 'dev:desktop': 10 } },
  ]
  it('calcula medias y tasas', () => {
    const s = summarize(days)
    expect(s.sessions).toBe(20)
    expect(s.avgSecs).toBe(150)
    expect(s.engagedRate).toBe(0.5)
    expect(s.returningRate).toBe(0.3)
    expect(s.funnel.map((f) => f.n)).toEqual([20, 15, 10, 4])
    expect(s.devices).toEqual([{ key: 'desktop', n: 16 }, { key: 'mobile', n: 4 }])
    expect(s.features[0]).toMatchObject({ key: 'recommend', sessions: 15, uses: 9, pct: 0.75 })
  })
  it('no divide por cero', () => {
    const s = summarize([])
    expect(s.avgSecs).toBe(0)
    expect(delta(5, 0)).toBeNull()
    expect(delta(15, 10)).toBe(0.5)
  })
  it('genera datos de ejemplo coherentes', () => {
    const d = sampleDays(60)
    expect(d).toHaveLength(60)
    const s = summarize(d)
    expect(s.sessions).toBeGreaterThan(500)
    expect(s.engagedRate).toBeGreaterThan(0.4)
    expect(s.engagedRate).toBeLessThan(0.9)
  })
})
