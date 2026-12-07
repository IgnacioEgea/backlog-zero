import { useMemo, useState } from 'react'
import { AlertCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import type { Library } from '../lib/store'
import { STATUSES, type Game, type Status } from '../lib/types'
import { remainingHours } from '../lib/recommend'
import { useI18n } from '../lib/i18n'
import { Button, Chip, Cover, cx, inputCls, STATUS_COLOR, StatusDot } from './ui'
import { track } from '../lib/track'

type Sort = 'recent' | 'remaining' | 'title'

export function LibraryView({ lib, onAdd, onSteam, onEdit }: { lib: Library; onAdd: () => void; onSteam: () => void; onEdit: (g: Game) => void }) {
  const { t } = useI18n()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Status | 'all' | 'missing'>('all')
  const [sort, setSort] = useState<Sort>('recent')
  const [confirmClear, setConfirmClear] = useState(false)

  const counts = useMemo(() => Object.fromEntries(STATUSES.map((s) => [s, lib.games.filter((g) => g.status === s).length])), [lib.games])
  const missing = lib.games.filter((g) => g.main == null && !g.endless && (g.status === 'pendiente' || g.status === 'jugando')).length

  const list = useMemo(() => {
    const n = q.trim().toLowerCase()
    const out = lib.games.filter(
      (g) =>
        (filter === 'all' || (filter === 'missing' ? g.main == null && !g.endless && (g.status === 'pendiente' || g.status === 'jugando') : g.status === filter)) &&
        (!n || g.title.toLowerCase().includes(n)),
    )
    if (sort === 'title') out.sort((a, b) => a.title.localeCompare(b.title))
    if (sort === 'remaining') out.sort((a, b) => (remainingHours(a) ?? 1e9) - (remainingHours(b) ?? 1e9))
    if (sort === 'recent') out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return out
  }, [lib.games, q, filter, sort])

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <input className={cx(inputCls, 'pl-10')} placeholder={t('lib.search')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <select className={cx(inputCls, 'w-auto')} value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label={t('lib.sort')}>
            <option value="recent">{t('lib.sort.recent')}</option>
            <option value="remaining">{t('lib.sort.remaining')}</option>
            <option value="title">{t('lib.sort.title')}</option>
          </select>
          <Button onClick={onSteam}>{t('lib.steam')}</Button>
          <Button variant="primary" onClick={onAdd}>
            <Plus size={16} /> <span className="hidden sm:inline">{t('lib.add')}</span>
          </Button>
        </div>
      </div>

      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
          {t('lib.all')} <span className="text-faint">{lib.games.length}</span>
        </Chip>
        {STATUSES.map((s) => (
          <Chip key={s} active={filter === s} onClick={() => setFilter(s)} color={STATUS_COLOR[s]}>
            {t(`status.${s}`)} <span className="text-faint">{counts[s]}</span>
          </Chip>
        ))}
      </div>

      {missing > 0 && filter !== 'missing' && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted">
          <AlertCircle size={16} className="text-[#d28e05]" />
          <span className="flex-1">{t('lib.missing', { n: missing })}</span>
          <button onClick={() => setFilter('missing')} className="font-medium text-ink underline underline-offset-4 cursor-pointer">
            {t('lib.showMissing')}
          </button>
        </div>
      )}

      {list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line py-16 text-center text-muted">{t('lib.empty')}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((g) => (
            <GameCard key={g.id} game={g} onEdit={() => onEdit(g)} onStatus={(s) => {
              lib.updateGame(g.id, { status: s })
              track('status', s)
            }} />
          ))}
        </ul>
      )}

      {lib.games.length > 0 && (
        <div className="mt-10 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirmClear) {
                lib.replaceAll([])
                setConfirmClear(false)
              } else setConfirmClear(true)
            }}
            onBlur={() => setConfirmClear(false)}
          >
            <Trash2 size={14} /> {confirmClear ? t('lib.clearConfirm') : t('lib.clear')}
          </Button>
        </div>
      )}
    </div>
  )
}

function GameCard({ game, onEdit, onStatus }: { game: Game; onEdit: () => void; onStatus: (s: Status) => void }) {
  const { t, hours, genre } = useI18n()
  const rem = remainingHours(game)
  const pct = game.main && !game.endless ? Math.min(100, (game.playedHours / game.main) * 100) : 0
  const closed = game.status === 'terminado' || game.status === 'abandonado'
  return (
    <li className="group overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-faint">
      <div className="relative">
        <Cover game={game} className={cx(closed && 'opacity-60 grayscale-[40%]')} />
        <button
          onClick={onEdit}
          className="absolute right-2 top-2 rounded-full bg-black/60 p-2 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 focus:opacity-100 cursor-pointer"
          aria-label={t('lib.edit')}
        >
          <Pencil size={14} />
        </button>
      </div>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="truncate font-semibold" title={game.title}>
            {game.title}
          </h3>
          <p className="text-xs text-muted">
            {genre(game.genre)}
            {game.main != null && ` · ${hours(game.main)} / ${game.complete != null ? hours(game.complete) : '—'}`}
          </p>
        </div>

        <div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: STATUS_COLOR[game.status] }} />
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-faint">
            <span>{t('lib.played', { h: hours(game.playedHours) })}</span>
            <span>
              {game.endless ? (
                t('lib.endless')
              ) : game.main == null ? (
                <button onClick={onEdit} className="text-[#d28e05] hover:underline cursor-pointer">
                  {t('lib.noDuration')}
                </button>
              ) : !closed && rem != null ? (
                t('lib.left', { h: hours(rem) })
              ) : null}
            </span>
          </div>
        </div>

        <label className="relative flex items-center">
          <StatusDot status={game.status} className="pointer-events-none absolute left-3" />
          <select
            value={game.status}
            onChange={(e) => onStatus(e.target.value as Status)}
            className="h-9 w-full cursor-pointer appearance-none rounded-lg border border-line bg-bg pl-7 pr-3 text-sm hover:border-faint focus:outline-none focus:border-accent"
            aria-label={t('dlg.status')}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(`status.${s}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
    </li>
  )
}
