export type Status = 'pendiente' | 'jugando' | 'terminado' | 'abandonado'
export type Mood = 'corto' | 'historia' | 'relajado' | 'coop' | 'competitivo' | 'reto'

export interface Game {
  id: string
  title: string
  appid?: number
  genre: string
  main?: number
  complete?: number
  tags: Mood[]
  status: Status
  playedHours: number
  addedAt: string
  updatedAt: string
  source: 'manual' | 'steam' | 'demo'
  endless?: boolean
}

export const STATUSES: Status[] = ['pendiente', 'jugando', 'terminado', 'abandonado']
export const MOODS: Mood[] = ['corto', 'historia', 'relajado', 'coop', 'competitivo', 'reto']
