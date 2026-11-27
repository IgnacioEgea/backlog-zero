import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'es' | 'en'

const es = {
  'app.tagline': 'Qué jugar de tu backlog',
  'nav.library': 'Biblioteca',
  'nav.play': 'Qué juego',
  'nav.stats': 'Estadísticas',
  'footer.made': 'Diseño y desarrollo',
  'footer.note': 'Duraciones aproximadas a partir de medias de la comunidad. Tus datos se quedan en tu navegador.',

  'hero.kicker': 'Tu backlog, por fin bajo control',
  'hero.title': 'Deja de acumular juegos. Empieza a jugarlos.',
  'hero.body': 'Dime cuánto tiempo tienes esta semana y qué te apetece, y te digo qué jugar de tu propia biblioteca. Sin cuentas: todo se guarda en tu navegador.',
  'hero.demo': 'Probar con una biblioteca de ejemplo',
  'hero.demoHint': '36 juegos, un backlog muy realista',
  'hero.steam': 'Importar de Steam',
  'hero.steamHint': 'Con tu perfil público',
  'hero.manual': 'Añadir a mano',
  'hero.manualHint': 'Más de 150 juegos con duración incluida',

  'lib.search': 'Buscar en tu biblioteca',
  'lib.all': 'Todos',
  'lib.add': 'Añadir juego',
  'lib.steam': 'Steam',
  'lib.clear': 'Vaciar',
  'lib.clearConfirm': '¿Seguro? Pulsa otra vez para borrar toda la biblioteca.',
  'lib.sort.recent': 'Recientes',
  'lib.sort.remaining': 'Menos tiempo restante',
  'lib.sort.title': 'Título',
  'lib.empty': 'Ningún juego coincide con el filtro.',
  'lib.noDuration': 'Sin duración',
  'lib.left': '{h} restantes',
  'lib.played': '{h} jugadas',
  'lib.of': 'de {h}',
  'lib.edit': 'Editar',
  'lib.count': '{n} juegos',
  'lib.missing': '{n} juegos sin duración estimada. Añádela para que cuenten en el recomendador y las estadísticas.',
  'lib.showMissing': 'Ver cuáles',

  'status.pendiente': 'Pendiente',
  'status.jugando': 'Jugando',
  'status.terminado': 'Terminado',
  'status.abandonado': 'Abandonado',

  'mood.corto': 'Algo corto',
  'mood.historia': 'Buena historia',
  'mood.relajado': 'Relajado',
  'mood.coop': 'Cooperativo',
  'mood.competitivo': 'Competitivo',
  'mood.reto': 'Un reto',

  'dlg.addTitle': 'Añadir juego',
  'dlg.editTitle': 'Editar juego',
  'dlg.name': 'Título',
  'dlg.namePh': 'Busca en el catálogo o escribe uno nuevo',
  'dlg.fromCatalog': 'Datos del catálogo',
  'dlg.genre': 'Género',
  'dlg.main': 'Historia (h)',
  'dlg.complete': 'Completista (h)',
  'dlg.played': 'Horas jugadas',
  'dlg.status': 'Estado',
  'dlg.tags': 'Qué tipo de juego es',
  'dlg.save': 'Guardar',
  'dlg.add': 'Añadir',
  'dlg.cancel': 'Cancelar',
  'dlg.delete': 'Eliminar',
  'dlg.close': 'Cerrar',
  'lib.sort': 'Ordenar',

  'steam.title': 'Importar de Steam',
  'steam.body': 'Pega la URL de tu perfil, tu ID personalizada o tu SteamID64. El perfil y los detalles de juego tienen que ser públicos.',
  'steam.ph': 'steamcommunity.com/id/tu-usuario',
  'steam.go': 'Importar',
  'steam.loading': 'Leyendo tu biblioteca…',
  'steam.done': 'Importados {n} juegos nuevos. {m} tienen duración del catálogo. Revisa los estados: los hemos deducido de tus horas jugadas.',
  'steam.err.not_configured': 'La importación de Steam aún no está activada en este sitio. Mientras tanto, prueba la biblioteca de ejemplo.',
  'steam.err.profile_not_found': 'No encontramos ese perfil. Revisa la URL o la ID.',
  'steam.err.private_profile': 'El perfil o sus detalles de juego son privados. Hazlos públicos en Steam > Privacidad y vuelve a intentarlo.',
  'steam.err.generic': 'Steam no responde ahora mismo. Inténtalo en unos minutos.',
  'steam.privacy': 'Solo leemos la lista de juegos y horas. No guardamos nada fuera de tu navegador.',

  'play.kicker': 'Recomendador',
  'play.title': '¿Qué juego esta semana?',
  'play.hours': 'Tiempo disponible esta semana',
  'play.mood': 'Lo que te apetece',
  'play.moodHint': 'Elige una o varias, o ninguna',
  'play.reroll': 'Otra tirada',
  'play.start': 'Empezar',
  'play.started': 'En marcha',
  'play.empty': 'No hay juegos pendientes con duración estimada. Añade alguno a tu biblioteca.',
  'play.h.fitsPlaying': 'Lo terminas esta semana',
  'play.h.fits': 'Te cabe entero esta semana',
  'play.h.progress': 'Avanzas un {p} %',
  'play.r.fits': 'Le quedan unas {r} y tienes {w}.',
  'play.r.progress': 'Con {w} completas cerca del {p} % de lo que le queda ({r}).',
  'play.r.mood': 'Encaja con lo que te apetece: {m}.',
  'play.r.started': 'Ya lo tienes empezado ({h} jugadas).',
  'play.r.overtime': 'Llevas {h}, más que la duración media: el final debe de estar cerca.',
  'play.h.endless': 'Para sesiones sueltas',
  'play.r.endless': 'No tiene un final como tal: ideal para echar un rato, aunque no vacía tu backlog.',
  'lib.endless': 'Sin final',
  'stats.endless': '{n} juegos sin final (competitivos o sandbox) tampoco suman horas.',
  'play.r.waitingMonths': 'Lleva más de {n} meses esperando en tu biblioteca.',
  'play.r.waitingYears': 'Lleva más de {n} años esperando en tu biblioteca.',
  'play.how': 'Cómo decide',
  'play.howBody': 'Puntúa cada juego pendiente o en curso según cuánto le queda frente a tu tiempo, cuántas de tus apetencias cumple y si ya lo empezaste. Evita repetir género si hay alternativas igual de buenas.',

  'stats.kicker': 'Panel',
  'stats.title': 'Tu backlog en números',
  'stats.pending': 'Horas pendientes',
  'stats.pendingSub': 'en {n} juegos',
  'stats.years': 'Años para acabarlo',
  'stats.finishRate': 'Tasa de finalización',
  'stats.finishRateSub': '{a} de {b} cerrados',
  'stats.never': 'Sin estrenar',
  'stats.neverSub': 'juegos con 0 h',
  'stats.headline': 'Al ritmo de {w} a la semana terminas tu backlog en',
  'stats.headlineYears': '{n} años',
  'stats.headlineDate': 'Hacia {d}, si no compras nada más.',
  'stats.never.done': 'Ya no tienes backlog. Enhorabuena.',
  'stats.rate': 'Tu ritmo',
  'stats.perWeek': '{h}/sem',
  'stats.byGenre': 'Horas pendientes por género',
  'stats.byGenreSub': 'Historia principal restante de juegos pendientes y en curso',
  'stats.byStatus': 'Estado de la biblioteca',
  'stats.whatIf': '¿Y si jugaras más?',
  'stats.whatIfSub': 'Años para vaciar el backlog según horas por semana',
  'stats.heaviest': 'Los que más pesan',
  'stats.heaviestSub': 'Horas restantes de historia principal',
  'stats.unknown': '{n} juegos sin duración no cuentan en estas cifras.',
  'stats.table': 'Ver como tabla',
  'stats.chart': 'Ver gráfico',
  'stats.games': 'juegos',
  'stats.hours': 'horas',
  'stats.empty': 'Añade juegos para ver tus estadísticas.',
  'unit.h': '{n} h',
  'unit.min': '{n} min',
  'genre.Otros': 'Otros',
}

type Key = keyof typeof es

const en: Record<Key, string> = {
  'app.tagline': 'What to play from your backlog',
  'nav.library': 'Library',
  'nav.play': 'What to play',
  'nav.stats': 'Stats',
  'footer.made': 'Design & development',
  'footer.note': 'Durations are approximate community averages. Your data stays in your browser.',

  'hero.kicker': 'Your backlog, finally under control',
  'hero.title': 'Stop hoarding games. Start playing them.',
  'hero.body': "Tell me how much time you have this week and what you're in the mood for, and I'll pick what to play from your own library. No accounts: everything is saved in your browser.",
  'hero.demo': 'Try it with a sample library',
  'hero.demoHint': '36 games, a very realistic backlog',
  'hero.steam': 'Import from Steam',
  'hero.steamHint': 'With your public profile',
  'hero.manual': 'Add manually',
  'hero.manualHint': '150+ games with durations built in',

  'lib.search': 'Search your library',
  'lib.all': 'All',
  'lib.add': 'Add game',
  'lib.steam': 'Steam',
  'lib.clear': 'Clear',
  'lib.clearConfirm': 'Sure? Click again to delete your whole library.',
  'lib.sort.recent': 'Recent',
  'lib.sort.remaining': 'Least time left',
  'lib.sort.title': 'Title',
  'lib.empty': 'No games match this filter.',
  'lib.noDuration': 'No duration',
  'lib.left': '{h} left',
  'lib.played': '{h} played',
  'lib.of': 'of {h}',
  'lib.edit': 'Edit',
  'lib.count': '{n} games',
  'lib.missing': '{n} games have no estimated duration. Add one so they count in recommendations and stats.',
  'lib.showMissing': 'Show them',

  'status.pendiente': 'Backlog',
  'status.jugando': 'Playing',
  'status.terminado': 'Finished',
  'status.abandonado': 'Dropped',

  'mood.corto': 'Something short',
  'mood.historia': 'Great story',
  'mood.relajado': 'Chill',
  'mood.coop': 'Co-op',
  'mood.competitivo': 'Competitive',
  'mood.reto': 'A challenge',

  'dlg.addTitle': 'Add game',
  'dlg.editTitle': 'Edit game',
  'dlg.name': 'Title',
  'dlg.namePh': 'Search the catalog or type a new one',
  'dlg.fromCatalog': 'Catalog data',
  'dlg.genre': 'Genre',
  'dlg.main': 'Main story (h)',
  'dlg.complete': 'Completionist (h)',
  'dlg.played': 'Hours played',
  'dlg.status': 'Status',
  'dlg.tags': 'What kind of game it is',
  'dlg.save': 'Save',
  'dlg.add': 'Add',
  'dlg.cancel': 'Cancel',
  'dlg.delete': 'Delete',
  'dlg.close': 'Close',
  'lib.sort': 'Sort',

  'steam.title': 'Import from Steam',
  'steam.body': 'Paste your profile URL, custom ID or SteamID64. Your profile and game details must be public.',
  'steam.ph': 'steamcommunity.com/id/your-name',
  'steam.go': 'Import',
  'steam.loading': 'Reading your library…',
  'steam.done': 'Imported {n} new games. {m} have catalog durations. Check the statuses: we guessed them from your playtime.',
  'steam.err.not_configured': "Steam import isn't enabled on this site yet. Meanwhile, try the sample library.",
  'steam.err.profile_not_found': "We couldn't find that profile. Check the URL or ID.",
  'steam.err.private_profile': 'Your profile or game details are private. Make them public in Steam > Privacy and try again.',
  'steam.err.generic': "Steam isn't responding right now. Try again in a few minutes.",
  'steam.privacy': 'We only read your game list and playtime. Nothing is stored outside your browser.',

  'play.kicker': 'Recommender',
  'play.title': 'What should I play this week?',
  'play.hours': 'Time available this week',
  'play.mood': "What you're in the mood for",
  'play.moodHint': 'Pick one, several or none',
  'play.reroll': 'Reroll',
  'play.start': 'Start',
  'play.started': 'On it',
  'play.empty': 'No backlog games with an estimated duration. Add some to your library.',
  'play.h.fitsPlaying': 'You finish it this week',
  'play.h.fits': 'Fits entirely this week',
  'play.h.progress': 'You get {p}% through',
  'play.r.fits': 'About {r} left and you have {w}.',
  'play.r.progress': 'With {w} you cover about {p}% of what is left ({r}).',
  'play.r.mood': "Matches what you're in the mood for: {m}.",
  'play.r.started': 'You already started it ({h} played).',
  'play.r.overtime': "You've put in {h}, more than the average: the ending must be close.",
  'play.h.endless': 'For a quick session',
  'play.r.endless': "It doesn't really end: great for a session, though it won't shrink your backlog.",
  'lib.endless': 'Endless',
  'stats.endless': "{n} endless games (competitive or sandbox) don't add hours either.",
  'play.r.waitingMonths': 'It has been waiting in your library for over {n} months.',
  'play.r.waitingYears': 'It has been waiting in your library for over {n} years.',
  'play.how': 'How it decides',
  'play.howBody': 'Each backlog or in-progress game is scored on time left versus your time, how many of your moods it matches and whether you already started it. It avoids repeating a genre when there are equally good alternatives.',

  'stats.kicker': 'Dashboard',
  'stats.title': 'Your backlog in numbers',
  'stats.pending': 'Hours left',
  'stats.pendingSub': 'across {n} games',
  'stats.years': 'Years to clear it',
  'stats.finishRate': 'Completion rate',
  'stats.finishRateSub': '{a} of {b} closed',
  'stats.never': 'Never launched',
  'stats.neverSub': 'games with 0 h',
  'stats.headline': 'At {w} a week you clear your backlog in',
  'stats.headlineYears': '{n} years',
  'stats.headlineDate': "Around {d}, if you don't buy anything else.",
  'stats.never.done': 'No backlog left. Congratulations.',
  'stats.rate': 'Your pace',
  'stats.perWeek': '{h}/wk',
  'stats.byGenre': 'Hours left by genre',
  'stats.byGenreSub': 'Remaining main story of backlog and in-progress games',
  'stats.byStatus': 'Library status',
  'stats.whatIf': 'What if you played more?',
  'stats.whatIfSub': 'Years to clear the backlog by hours per week',
  'stats.heaviest': 'The heaviest ones',
  'stats.heaviestSub': 'Main story hours left',
  'stats.unknown': "{n} games without a duration aren't counted here.",
  'stats.table': 'View as table',
  'stats.chart': 'View chart',
  'stats.games': 'games',
  'stats.hours': 'hours',
  'stats.empty': 'Add games to see your stats.',
  'unit.h': '{n} h',
  'unit.min': '{n} min',
  'genre.Otros': 'Other',
}

const genreEn: Record<string, string> = {
  Acción: 'Action', Aventura: 'Adventure', RPG: 'RPG', Soulslike: 'Soulslike', Metroidvania: 'Metroidvania',
  Plataformas: 'Platformer', Roguelike: 'Roguelike', Puzle: 'Puzzle', Narrativo: 'Narrative', Terror: 'Horror',
  Shooter: 'Shooter', Deportes: 'Sports & racing', Lucha: 'Fighting', Social: 'Party', Estrategia: 'Strategy',
  Simulación: 'Simulation', Supervivencia: 'Survival', 'Sin clasificar': 'Unsorted', Otros: 'Other',
}

const dicts = { es, en }

export type T = (key: Key, params?: Record<string, string | number>) => string

interface Ctx {
  lang: Lang
  setLang: (l: Lang) => void
  t: T
  genre: (g: string) => string
  hours: (h: number) => string
  num: (n: number, digits?: number) => string
}

const I18n = createContext<Ctx>(null!)

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem('partida-pendiente:lang')
    if (saved === 'es' || saved === 'en') return saved
  } catch {
    /* sin almacenamiento */
  }
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('partida-pendiente:lang', lang)
    } catch {
      /* sin almacenamiento */
    }
  }, [lang])

  const locale = lang === 'es' ? 'es-ES' : 'en-GB'
  const num = (n: number, digits = 0) => n.toLocaleString(locale, { maximumFractionDigits: digits, minimumFractionDigits: 0 })
  const t: T = (key, params) => {
    let s: string = dicts[lang][key] ?? es[key] ?? key
    if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v))
    return s
  }
  const hours = (h: number) =>
    h > 0 && h < 1 ? t('unit.min', { n: Math.round(h * 60) }) : t('unit.h', { n: num(h, h < 10 ? 1 : 0) })
  const genre = (g: string) => (lang === 'en' ? genreEn[g] ?? g : g)

  return <I18n.Provider value={{ lang, setLang, t, genre, hours, num }}>{children}</I18n.Provider>
}

export const useI18n = () => useContext(I18n)
export type { Key as I18nKey }
