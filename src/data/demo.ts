import { CATALOG } from './catalog'
import type { Game, Status } from '../lib/types'
import { uid } from '../lib/store'

// Biblioteca de ejemplo: un backlog creíble de alguien que compra más de lo que juega.
const picks: [string, Status, number, number][] = [
  // título, estado, horas jugadas, hace cuántos días se añadió
  ['Hades', 'jugando', 14, 400],
  ['Elden Ring', 'jugando', 31, 600],
  ['Disco Elysium', 'pendiente', 0, 900],
  ["Baldur's Gate 3", 'pendiente', 3, 300],
  ['The Witcher 3: Wild Hunt', 'abandonado', 22, 1500],
  ['Hollow Knight', 'terminado', 34, 1200],
  ['Celeste', 'terminado', 10, 1100],
  ['Outer Wilds', 'pendiente', 0, 700],
  ['Return of the Obra Dinn', 'pendiente', 0, 650],
  ['It Takes Two', 'pendiente', 0, 200],
  ['Stardew Valley', 'jugando', 40, 1000],
  ['Red Dead Redemption 2', 'pendiente', 6, 800],
  ['Inside', 'pendiente', 0, 950],
  ['Portal 2', 'terminado', 9, 2000],
  ['Persona 5 Royal', 'pendiente', 0, 500],
  ['Slay the Spire', 'jugando', 25, 850],
  ['A Short Hike', 'pendiente', 0, 400],
  ['Cyberpunk 2077', 'abandonado', 12, 1300],
  ['Sekiro: Shadows Die Twice', 'pendiente', 2, 1000],
  ['Firewatch', 'pendiente', 0, 1400],
  ['Deep Rock Galactic', 'pendiente', 0, 250],
  ['Rocket League', 'jugando', 60, 1600],
  ['Inscryption', 'pendiente', 0, 600],
  ['Subnautica', 'pendiente', 0, 1100],
  ['Hi-Fi Rush', 'pendiente', 0, 450],
  ['Yakuza 0', 'pendiente', 4, 1250],
  ['Ori and the Will of the Wisps', 'terminado', 13, 700],
  ['Balatro', 'jugando', 18, 150],
  ['Signalis', 'pendiente', 0, 350],
  ['Factorio', 'pendiente', 0, 900],
  ['Dredge', 'pendiente', 0, 300],
  ['Mass Effect Legendary Edition', 'pendiente', 0, 1200],
  ['Unpacking', 'terminado', 3, 500],
  ['Monster Hunter: World', 'abandonado', 15, 1700],
  ['Spiritfarer', 'pendiente', 0, 800],
  ['DOOM Eternal', 'pendiente', 0, 1000],
]

export function demoLibrary(): Game[] {
  const now = Date.now()
  return picks.flatMap(([title, status, played, daysAgo]) => {
    const c = CATALOG.find((x) => x.title === title)
    if (!c) return []
    const added = new Date(now - daysAgo * 86_400_000).toISOString()
    return [{ id: uid(), title: c.title, appid: c.appid, genre: c.genre, main: c.main, complete: c.complete, tags: c.tags, endless: c.endless, status, playedHours: played, addedAt: added, updatedAt: added, source: 'demo' as const }]
  })
}
