import { lazy, Suspense, useEffect, useState } from 'react'
import { BarChart3, Dices, Library as LibIcon } from 'lucide-react'
import { useLibrary } from './lib/store'
import { useI18n } from './lib/i18n'
import type { Game } from './lib/types'
import { demoLibrary } from './data/demo'
import { Onboarding } from './components/Onboarding'
import { LibraryView } from './components/LibraryView'
import { RecommenderView } from './components/RecommenderView'
import { GameDialog } from './components/GameDialog'
import { SteamDialog } from './components/SteamDialog'
import { cx } from './components/ui'

import { startSession, track } from './lib/track'

const StatsView = lazy(() => import('./components/StatsView').then((m) => ({ default: m.StatsView })))
const AdminView = lazy(() => import('./components/AdminView').then((m) => ({ default: m.AdminView })))

type Tab = 'play' | 'library' | 'stats' | 'admin'
const tabFromHash = (): Tab => (['play', 'library', 'stats', 'admin'].includes(location.hash.slice(1)) ? (location.hash.slice(1) as Tab) : 'play')
const TAB_FEATURE = { play: 'recommend', library: 'library', stats: 'stats' } as const

export default function App() {
  const lib = useLibrary()
  const { t, lang, setLang } = useI18n()
  const [tab, setTab] = useState<Tab>(tabFromHash)
  const [editing, setEditing] = useState<Game | undefined>()
  const [gameOpen, setGameOpen] = useState(false)
  const [steamOpen, setSteamOpen] = useState(false)

  useEffect(() => {
    const on = () => setTab(tabFromHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => {
    if (tab !== 'admin') startSession(lang)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const empty = lib.games.length === 0
  useEffect(() => {
    if (!empty && tab !== 'admin') track(TAB_FEATURE[tab])
  }, [tab, empty])

  const go = (x: Tab) => {
    history.replaceState(null, '', `#${x}`)
    setTab(x)
    window.scrollTo({ top: 0 })
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'play', label: t('nav.play'), icon: <Dices size={16} /> },
    { id: 'library', label: t('nav.library'), icon: <LibIcon size={16} /> },
    { id: 'stats', label: t('nav.stats'), icon: <BarChart3 size={16} /> },
  ]

  const openAdd = () => {
    setEditing(undefined)
    setGameOpen(true)
  }

  return (
    <div className="grain relative min-h-screen">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4 py-5">
          <button onClick={() => go('play')} className="flex items-center gap-3 cursor-pointer">
            <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-ink">
              <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
                <path d="M7 4.5v15l12-7.5z" />
              </svg>
            </span>
            <span className="text-left leading-tight">
              <span className="block font-display text-lg font-bold">Backlog Zero</span>
              <span className="hidden text-xs text-faint sm:block">{t('app.tagline')}</span>
            </span>
          </button>

          {!empty && tab !== 'admin' && (
            <nav className="hidden items-center gap-1 rounded-2xl border border-line bg-surface p-1 md:flex">
              {tabs.map((x) => (
                <button
                  key={x.id}
                  onClick={() => go(x.id)}
                  className={cx('flex h-9 items-center gap-2 rounded-xl px-4 text-sm transition-colors cursor-pointer', tab === x.id ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink')}
                  aria-current={tab === x.id ? 'page' : undefined}
                >
                  {x.icon}
                  {x.label}
                </button>
              ))}
            </nav>
          )}

          <div className="flex rounded-xl border border-line p-0.5 text-xs font-semibold" role="group" aria-label="Idioma / Language">
            {(['es', 'en'] as const).map((l) => (
              <button key={l} onClick={() => {
                  if (l !== lang) track('lang', l)
                  setLang(l)
                }} aria-pressed={lang === l} className={cx('h-8 w-9 rounded-lg uppercase cursor-pointer', lang === l ? 'bg-surface-2 text-ink' : 'text-faint hover:text-ink')}>
                {l}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 pb-28 pt-6 md:pb-16">
          {tab === 'admin' ? (
            <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-surface" />}>
              <AdminView />
            </Suspense>
          ) : empty ? (
            <Onboarding
              onDemo={() => {
                track('demo')
                lib.replaceAll(demoLibrary())
                go('play')
              }}
              onSteam={() => setSteamOpen(true)}
              onManual={openAdd}
            />
          ) : tab === 'library' ? (
            <LibraryView
              lib={lib}
              onAdd={openAdd}
              onSteam={() => setSteamOpen(true)}
              onEdit={(g) => {
                setEditing(g)
                setGameOpen(true)
              }}
            />
          ) : tab === 'stats' ? (
            <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-surface" />}>
              <StatsView lib={lib} />
            </Suspense>
          ) : (
            <RecommenderView lib={lib} />
          )}
        </main>

        <footer className="flex flex-col gap-2 border-t border-line py-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            {t('footer.made')}:{' '}
            <a href="https://github.com/IgnacioEgea" className="text-muted hover:text-ink" target="_blank" rel="noreferrer">
              Nacho Egea
            </a>
          </p>
          <p className="max-w-xl sm:text-right">{t('footer.note')}</p>
        </footer>
      </div>

      {/* Navegación inferior en móvil */}
      {!empty && tab !== 'admin' && (
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-bg/90 backdrop-blur md:hidden">
          {tabs.map((x) => (
            <button key={x.id} onClick={() => go(x.id)} className={cx('flex flex-col items-center gap-1 py-3 text-xs cursor-pointer', tab === x.id ? 'text-accent' : 'text-muted')}>
              {x.icon}
              {x.label}
            </button>
          ))}
        </nav>
      )}

      <GameDialog
        open={gameOpen}
        game={editing}
        onClose={() => setGameOpen(false)}
        onSave={(g) => {
          if (editing) {
            lib.updateGame(g.id, g)
            track('edit')
          } else {
            track('manual')
            lib.addGames([g])
            if (empty) go('library')
          }
        }}
        onDelete={lib.removeGame}
      />
      <SteamDialog
        open={steamOpen}
        onClose={() => setSteamOpen(false)}
        onImport={(gs) => {
          const n = lib.addGames(gs)
          go('library')
          return n
        }}
      />
    </div>
  )
}
