import type { Mood } from '../lib/types'

/**
 * Catálogo propio de duraciones. Valores aproximados en horas, redondeados a
 * partir de medias públicas de la comunidad (historia principal / completista).
 * Son estimaciones orientativas: el usuario puede editarlas en cada juego.
 */
export interface CatalogEntry {
  title: string
  appid?: number
  genre: string
  main: number
  complete: number
  tags: Mood[]
  /** Juegos sin final real (competitivos, sandbox, servicios): no suman horas al backlog. */
  endless?: boolean
}

type Row = [string, number | null, string, number, number, Mood[]]

const rows: Row[] = [
  // Acción y aventura
  ['God of War', 1593500, 'Acción', 21, 51, ['historia']],
  ['Red Dead Redemption 2', 1174180, 'Acción', 50, 175, ['historia']],
  ['Ghost of Tsushima', 2215430, 'Acción', 25, 62, ['historia']],
  ["Marvel's Spider-Man Remastered", 1817070, 'Acción', 17, 35, ['historia']],
  ['The Last of Us Part I', 1888930, 'Acción', 15, 31, ['historia']],
  ['Uncharted: Legacy of Thieves', 1659420, 'Acción', 18, 40, ['historia']],
  ['Horizon Zero Dawn', 1151640, 'Acción', 22, 60, ['historia']],
  ['Days Gone', 1259420, 'Acción', 36, 70, ['historia']],
  ['Control', 870780, 'Acción', 12, 30, ['historia']],
  ['Death Stranding', 1850570, 'Aventura', 41, 100, ['historia', 'relajado']],
  ['Hi-Fi Rush', 1817230, 'Acción', 11, 30, ['reto']],
  ['Sifu', 2138710, 'Acción', 9, 25, ['reto']],
  ['Black Myth: Wukong', 2358720, 'Acción', 37, 75, ['reto', 'historia']],
  ['Indiana Jones and the Great Circle', 2677660, 'Aventura', 16, 44, ['historia']],
  ['Stellar Blade', 3489700, 'Acción', 25, 50, ['reto']],
  ['Stray', 1332010, 'Aventura', 5, 9, ['relajado', 'historia']],
  ['Psychonauts 2', 607080, 'Plataformas', 15, 26, ['historia']],
  ['Hogwarts Legacy', 990080, 'Aventura', 26, 70, ['historia', 'relajado']],
  ['Dishonored', 205100, 'Acción', 12, 30, ['historia']],
  ['Prey', 480490, 'Shooter', 17, 40, ['historia']],
  ['BioShock Infinite', 8870, 'Shooter', 11, 21, ['historia']],
  ['Hitman: World of Assassination', 1659040, 'Acción', 35, 200, ['reto']],
  ['Brothers: A Tale of Two Sons', 225080, 'Aventura', 3, 4, ['historia', 'corto']],
  ['It Takes Two', 1426210, 'Aventura', 13, 17, ['coop', 'historia']],
  ['Split Fiction', 2001120, 'Aventura', 14, 18, ['coop', 'historia']],
  ['A Way Out', 1222700, 'Aventura', 6, 8, ['coop', 'historia']],

  // RPG
  ['The Witcher 3: Wild Hunt', 292030, 'RPG', 52, 175, ['historia']],
  ["Baldur's Gate 3", 1086940, 'RPG', 75, 170, ['historia', 'coop']],
  ['Cyberpunk 2077', 1091500, 'RPG', 26, 105, ['historia']],
  ['Disco Elysium', 632470, 'RPG', 23, 45, ['historia', 'relajado']],
  ['Mass Effect Legendary Edition', 1328670, 'RPG', 85, 160, ['historia']],
  ['Persona 5 Royal', 1687950, 'RPG', 103, 140, ['historia']],
  ['Metaphor: ReFantazio', 2679460, 'RPG', 70, 105, ['historia']],
  ['Clair Obscur: Expedition 33', 1903340, 'RPG', 32, 65, ['historia', 'reto']],
  ['Final Fantasy VII Remake Intergrade', 1462040, 'RPG', 36, 100, ['historia']],
  ['Final Fantasy X/X-2 HD Remaster', 359870, 'RPG', 50, 155, ['historia']],
  ['Yakuza 0', 638970, 'RPG', 30, 125, ['historia']],
  ['Yakuza: Like a Dragon', 1235140, 'RPG', 45, 100, ['historia']],
  ['NieR:Automata', 524220, 'RPG', 20, 65, ['historia']],
  ['The Elder Scrolls V: Skyrim', 489830, 'RPG', 34, 230, ['historia']],
  ['Fallout 4', 377160, 'RPG', 28, 150, ['historia']],
  ['Fallout: New Vegas', 22380, 'RPG', 27, 125, ['historia']],
  ['Starfield', 1716740, 'RPG', 23, 150, ['historia']],
  ['Kingdom Come: Deliverance', 379430, 'RPG', 43, 150, ['historia']],
  ['Kingdom Come: Deliverance II', 1771300, 'RPG', 50, 140, ['historia']],
  ['Pentiment', 1205520, 'Narrativo', 17, 25, ['historia', 'relajado']],
  ['Citizen Sleeper', 1578650, 'Narrativo', 7, 12, ['historia', 'relajado', 'corto']],
  ['Sea of Stars', 1244090, 'RPG', 29, 45, ['historia', 'relajado']],
  ['Chained Echoes', 1229240, 'RPG', 36, 55, ['historia']],
  ['Octopath Traveler', 921570, 'RPG', 62, 100, ['historia']],
  ['Monster Hunter: World', 582010, 'RPG', 47, 380, ['coop', 'reto']],
  ['Monster Hunter Rise', 1446780, 'RPG', 21, 200, ['coop', 'reto']],
  ['Monster Hunter Wilds', 2246340, 'RPG', 18, 100, ['coop', 'reto']],
  ['Undertale', 391540, 'RPG', 6, 20, ['historia', 'corto']],

  // Soulslike
  ['Elden Ring', 1245620, 'Soulslike', 59, 135, ['reto']],
  ['Dark Souls III', 374320, 'Soulslike', 32, 100, ['reto']],
  ['Dark Souls: Remastered', 570940, 'Soulslike', 42, 100, ['reto']],
  ['Sekiro: Shadows Die Twice', 814380, 'Soulslike', 30, 70, ['reto']],
  ['Lies of P', 1627720, 'Soulslike', 35, 70, ['reto', 'historia']],
  ['Armored Core VI', 1888160, 'Acción', 18, 60, ['reto']],

  // Metroidvania y plataformas
  ['Hollow Knight', 367520, 'Metroidvania', 27, 63, ['reto']],
  ['Hollow Knight: Silksong', 1030300, 'Metroidvania', 30, 60, ['reto']],
  ['Ori and the Blind Forest', 387290, 'Metroidvania', 8, 13, ['historia']],
  ['Ori and the Will of the Wisps', 1057090, 'Metroidvania', 12, 19, ['historia']],
  ['Animal Well', 813230, 'Metroidvania', 6, 25, ['relajado']],
  ['Celeste', 504230, 'Plataformas', 8, 40, ['reto', 'historia']],
  ['Cuphead', 268910, 'Plataformas', 11, 25, ['reto', 'coop']],
  ['Pizza Tower', 2231450, 'Plataformas', 7, 30, ['reto', 'corto']],
  ['Inside', 304430, 'Plataformas', 3, 5, ['historia', 'corto']],
  ['Limbo', 48000, 'Plataformas', 3, 5, ['corto']],
  ['Little Nightmares', 424840, 'Plataformas', 4, 7, ['corto', 'historia']],
  ['Gris', 683320, 'Plataformas', 4, 6, ['relajado', 'corto']],
  ['Katana ZERO', 460950, 'Acción', 5, 9, ['reto', 'historia', 'corto']],
  ['Hotline Miami', 219150, 'Acción', 5, 12, ['reto', 'corto']],

  // Roguelike
  ['Hades', 1145360, 'Roguelike', 22, 95, ['reto', 'historia']],
  ['Hades II', 1145350, 'Roguelike', 30, 100, ['reto', 'historia']],
  ['Dead Cells', 588650, 'Roguelike', 18, 140, ['reto']],
  ['Slay the Spire', 646570, 'Roguelike', 12, 120, ['reto', 'relajado']],
  ['Balatro', 2379780, 'Roguelike', 12, 100, ['relajado']],
  ['Vampire Survivors', 1794680, 'Roguelike', 15, 60, ['relajado', 'coop']],
  ['Inscryption', 1092790, 'Roguelike', 12, 25, ['historia']],
  ['Cult of the Lamb', 1313140, 'Roguelike', 14, 35, ['relajado']],
  ['Enter the Gungeon', 311690, 'Roguelike', 20, 150, ['reto', 'coop']],
  ['The Binding of Isaac: Rebirth', 250900, 'Roguelike', 20, 300, ['reto']],
  ['Risk of Rain 2', 632360, 'Roguelike', 15, 120, ['coop', 'reto']],
  ['Spelunky 2', 418530, 'Roguelike', 25, 150, ['reto', 'coop']],
  ['Noita', 881100, 'Roguelike', 30, 200, ['reto']],
  ['Into the Breach', 590380, 'Estrategia', 9, 60, ['reto']],
  ['FTL: Faster Than Light', 212680, 'Estrategia', 15, 80, ['reto']],

  // Puzle y narrativos
  ['Portal 2', 620, 'Puzle', 9, 22, ['historia', 'coop']],
  ['Portal', 400, 'Puzle', 3, 7, ['corto']],
  ['The Witness', 210970, 'Puzle', 21, 40, ['relajado']],
  ['The Talos Principle', 257510, 'Puzle', 16, 30, ['relajado', 'historia']],
  ['The Talos Principle 2', 835960, 'Puzle', 25, 40, ['relajado', 'historia']],
  ['Baba Is You', 736260, 'Puzle', 14, 50, ['relajado', 'reto']],
  ['Return of the Obra Dinn', 653530, 'Puzle', 9, 10, ['historia']],
  ['Outer Wilds', 753640, 'Aventura', 17, 23, ['historia']],
  ['Tunic', 553420, 'Aventura', 13, 21, ['reto']],
  ['Cocoon', 1497440, 'Puzle', 5, 7, ['relajado', 'corto']],
  ['Viewfinder', 1382070, 'Puzle', 5, 7, ['relajado', 'corto']],
  ['Superliminal', 1049410, 'Puzle', 3, 6, ['relajado', 'corto']],
  ['The Stanley Parable: Ultra Deluxe', 1703340, 'Narrativo', 4, 10, ['historia', 'corto']],
  ['Papers, Please', 239030, 'Narrativo', 5, 18, ['historia', 'corto']],
  ['Journey', 638230, 'Aventura', 2, 5, ['relajado', 'corto']],
  ['Firewatch', 383870, 'Narrativo', 4, 6, ['historia', 'relajado', 'corto']],
  ['What Remains of Edith Finch', 501300, 'Narrativo', 2, 3, ['historia', 'corto']],
  ['Night in the Woods', 481510, 'Narrativo', 10, 15, ['historia', 'relajado']],
  ['Oxenfree', 388880, 'Narrativo', 4, 9, ['historia', 'corto']],
  ['Kentucky Route Zero', 231200, 'Narrativo', 10, 12, ['historia', 'relajado']],
  ['Signalis', 1262350, 'Terror', 9, 15, ['historia']],
  ['A Short Hike', 1055540, 'Aventura', 2, 5, ['relajado', 'corto']],
  ['Unpacking', 1135690, 'Puzle', 3, 4, ['relajado', 'corto']],
  ['Spiritfarer', 972660, 'Aventura', 28, 40, ['relajado', 'historia', 'coop']],
  ['Sable', 757310, 'Aventura', 10, 20, ['relajado']],
  ['Dredge', 1562430, 'Aventura', 10, 17, ['relajado', 'historia']],
  ['Dave the Diver', 1868140, 'Aventura', 23, 40, ['relajado']],

  // Terror
  ['Resident Evil 2', 883710, 'Terror', 9, 30, ['historia']],
  ['Resident Evil 4', 2050650, 'Terror', 16, 45, ['historia']],
  ['Resident Evil Village', 1196590, 'Terror', 10, 30, ['historia']],
  ['Phasmophobia', 739630, 'Terror', 15, 80, ['coop']],
  ['Lethal Company', 1966720, 'Terror', 10, 40, ['coop']],

  // Shooter
  ['DOOM (2016)', 379720, 'Shooter', 12, 28, ['reto']],
  ['DOOM Eternal', 782330, 'Shooter', 15, 40, ['reto']],
  ['Half-Life 2', 220, 'Shooter', 13, 17, ['historia']],
  ['Half-Life: Alyx', 546560, 'Shooter', 12, 18, ['historia']],
  ['Titanfall 2', 1237970, 'Shooter', 6, 12, ['historia', 'competitivo']],
  ['Halo: The Master Chief Collection', 976730, 'Shooter', 45, 200, ['historia', 'coop']],
  ['Left 4 Dead 2', 550, 'Shooter', 10, 50, ['coop']],
  ['Deep Rock Galactic', 548430, 'Shooter', 30, 200, ['coop']],
  ['Helldivers 2', 553850, 'Shooter', 30, 150, ['coop', 'reto']],
  ['Counter-Strike 2', 730, 'Shooter', 100, 500, ['competitivo']],
  ['Apex Legends', 1172470, 'Shooter', 100, 500, ['competitivo']],

  // Competitivos y lucha
  ['Rocket League', 252950, 'Deportes', 50, 300, ['competitivo', 'coop']],
  ['Dota 2', 570, 'Estrategia', 100, 500, ['competitivo']],
  ['Street Fighter 6', 1364780, 'Lucha', 10, 80, ['competitivo']],
  ['Tekken 8', 1778820, 'Lucha', 8, 60, ['competitivo']],
  ['Mortal Kombat 1', 1971870, 'Lucha', 7, 50, ['competitivo', 'historia']],
  ['Fall Guys', 1097150, 'Deportes', 20, 100, ['competitivo', 'relajado']],
  ['Among Us', 945360, 'Social', 10, 50, ['competitivo', 'coop']],
  ['Overcooked! 2', 728880, 'Social', 10, 30, ['coop']],
  ['Forza Horizon 5', 1551360, 'Deportes', 20, 150, ['relajado', 'competitivo']],

  // Estrategia, gestión y simulación
  ["Sid Meier's Civilization VI", 289070, 'Estrategia', 40, 300, ['relajado', 'competitivo']],
  ['XCOM 2', 268500, 'Estrategia', 33, 85, ['reto']],
  ['Crusader Kings III', 1158310, 'Estrategia', 50, 300, ['historia']],
  ['Frostpunk', 323190, 'Estrategia', 15, 45, ['reto', 'historia']],
  ['RimWorld', 294100, 'Simulación', 50, 300, ['relajado']],
  ['Factorio', 427520, 'Simulación', 60, 250, ['relajado', 'coop']],
  ['Satisfactory', 526870, 'Simulación', 80, 200, ['relajado', 'coop']],
  ['Cities: Skylines', 255710, 'Simulación', 30, 200, ['relajado']],
  ['Stardew Valley', 413150, 'Simulación', 53, 160, ['relajado', 'coop']],
  ['Euro Truck Simulator 2', 227300, 'Simulación', 50, 300, ['relajado']],

  // Supervivencia
  ['Subnautica', 264710, 'Supervivencia', 30, 50, ['historia']],
  ['Terraria', 105600, 'Supervivencia', 52, 210, ['coop', 'relajado']],
  ['Valheim', 892970, 'Supervivencia', 55, 120, ['coop']],
  ["Don't Starve Together", 322330, 'Supervivencia', 30, 150, ['coop', 'reto']],
  ['Rain World', 312520, 'Supervivencia', 30, 70, ['reto']],
]

const ENDLESS = new Set([
  'Counter-Strike 2', 'Apex Legends', 'Rocket League', 'Dota 2', 'Street Fighter 6', 'Tekken 8', 'Fall Guys', 'Among Us',
  "Sid Meier's Civilization VI", 'Crusader Kings III', 'RimWorld', 'Factorio', 'Satisfactory', 'Cities: Skylines',
  'Euro Truck Simulator 2', 'Phasmophobia', 'Lethal Company', 'Deep Rock Galactic', 'Helldivers 2', 'Forza Horizon 5',
])

export const CATALOG: CatalogEntry[] = rows.map(([title, appid, genre, main, complete, tags]) => ({
  endless: ENDLESS.has(title) || undefined,
  title,
  appid: appid ?? undefined,
  genre,
  main,
  complete,
  tags: main <= 8 && !tags.includes('corto') ? [...tags, 'corto'] : tags,
}))

const byAppid = new Map(CATALOG.filter((c) => c.appid).map((c) => [c.appid!, c]))
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '')
const byName = new Map(CATALOG.map((c) => [normalize(c.title), c]))

export function findInCatalog(appid?: number, title?: string): CatalogEntry | undefined {
  return (appid && byAppid.get(appid)) || (title ? byName.get(normalize(title)) : undefined)
}

export function searchCatalog(q: string, limit = 8): CatalogEntry[] {
  const n = normalize(q)
  if (!n) return []
  return CATALOG.filter((c) => normalize(c.title).includes(n)).slice(0, limit)
}

export const GENRES = Array.from(new Set(CATALOG.map((c) => c.genre))).sort()
