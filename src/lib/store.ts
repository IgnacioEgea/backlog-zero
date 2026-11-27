import { useCallback, useEffect, useState } from 'react'
import type { Game } from './types'

const KEY = 'partida-pendiente:v1'

interface State {
  games: Game[]
  weeklyHours: number
}

const empty: State = { games: [], weeklyHours: 5 }

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty, ...JSON.parse(raw) } : empty
  } catch {
    return empty
  }
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export function useLibrary() {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* almacenamiento no disponible: la sesión sigue funcionando en memoria */
    }
  }, [state])

  const addGames = useCallback(
    (games: Game[]) => {
      const seen = new Set(state.games.map((g) => g.appid ?? g.title.toLowerCase()))
      const fresh = games.filter((g) => !seen.has(g.appid ?? g.title.toLowerCase()))
      setState((s) => ({ ...s, games: [...fresh, ...s.games] }))
      return fresh.length
    },
    [state.games],
  )

  const updateGame = useCallback((id: string, patch: Partial<Game>) => {
    setState((s) => ({
      ...s,
      games: s.games.map((g) => (g.id === id ? { ...g, ...patch, updatedAt: new Date().toISOString() } : g)),
    }))
  }, [])

  const removeGame = useCallback((id: string) => {
    setState((s) => ({ ...s, games: s.games.filter((g) => g.id !== id) }))
  }, [])

  const replaceAll = useCallback((games: Game[]) => setState((s) => ({ ...s, games })), [])
  const setWeeklyHours = useCallback((weeklyHours: number) => setState((s) => ({ ...s, weeklyHours })), [])

  return { ...state, addGames, updateGame, removeGame, replaceAll, setWeeklyHours }
}

export type Library = ReturnType<typeof useLibrary>
