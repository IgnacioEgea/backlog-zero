import { useEffect, useMemo, useState } from 'react'
import { Check, Trash2 } from 'lucide-react'
import { GENRES, searchCatalog, type CatalogEntry } from '../data/catalog'
import { uid } from '../lib/store'
import { MOODS, STATUSES, type Game, type Mood, type Status } from '../lib/types'
import { useI18n } from '../lib/i18n'
import { Button, Chip, Cover, Dialog, Field, inputCls, STATUS_COLOR } from './ui'

interface Props {
  open: boolean
  onClose: () => void
  game?: Game
  onSave: (g: Game) => void
  onDelete?: (id: string) => void
}

interface Draft {
  title: string
  appid?: number
  genre: string
  main: string
  complete: string
  played: string
  status: Status
  tags: Mood[]
  endless?: boolean
}

const blank: Draft = { title: '', genre: 'Aventura', main: '', complete: '', played: '0', status: 'pendiente', tags: [] }

export function GameDialog({ open, onClose, game, onSave, onDelete }: Props) {
  const { t, genre: genreName, hours } = useI18n()
  const [d, setD] = useState<Draft>(blank)
  const [focus, setFocus] = useState(false)

  useEffect(() => {
    if (!open) return
    setD(
      game
        ? {
            title: game.title,
            appid: game.appid,
            genre: game.genre,
            main: game.main?.toString() ?? '',
            complete: game.complete?.toString() ?? '',
            played: game.playedHours.toString(),
            status: game.status,
            tags: game.tags,
            endless: game.endless,
          }
        : blank,
    )
  }, [open, game])

  const suggestions = useMemo(() => (focus && !game ? searchCatalog(d.title, 6) : []), [d.title, focus, game])
  const genres = useMemo(() => Array.from(new Set([...GENRES, d.genre, 'Sin clasificar'])).sort(), [d.genre])

  const pick = (c: CatalogEntry) => {
    setD((x) => ({ ...x, title: c.title, appid: c.appid, genre: c.genre, main: String(c.main), complete: String(c.complete), tags: c.tags, endless: c.endless }))
    setFocus(false)
  }

  const num = (s: string) => (s.trim() === '' || isNaN(Number(s)) ? undefined : Math.max(0, Number(s)))

  const save = () => {
    if (!d.title.trim()) return
    const now = new Date().toISOString()
    onSave({
      id: game?.id ?? uid(),
      title: d.title.trim(),
      appid: d.appid,
      genre: d.genre,
      main: num(d.main),
      complete: num(d.complete),
      playedHours: num(d.played) ?? 0,
      status: d.status,
      tags: d.tags,
      addedAt: game?.addedAt ?? now,
      updatedAt: now,
      source: game?.source ?? 'manual',
      endless: d.endless,
    })
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title={game ? t('dlg.editTitle') : t('dlg.addTitle')} wide>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
        className="space-y-5"
      >
        <div className="relative">
          <Field label={t('dlg.name')}>
            <input
              autoFocus={!game}
              className={inputCls}
              value={d.title}
              placeholder={t('dlg.namePh')}
              onFocus={() => setFocus(true)}
              onBlur={() => setTimeout(() => setFocus(false), 150)}
              onChange={(e) => setD({ ...d, title: e.target.value, appid: undefined })}
            />
          </Field>
          {suggestions.length > 0 && (
            <ul className="absolute z-10 mt-2 w-full overflow-hidden rounded-xl border border-line bg-surface-2 shadow-xl">
              {suggestions.map((c) => (
                <li key={c.title}>
                  <button type="button" onMouseDown={() => pick(c)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-line/60 cursor-pointer">
                    <Cover game={c} compact className="w-20 shrink-0 rounded-md" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{c.title}</span>
                      <span className="block text-xs text-muted">
                        {genreName(c.genre)} · {hours(c.main)} / {hours(c.complete)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="col-span-2">
            <Field label={t('dlg.genre')}>
              <select className={inputCls} value={d.genre} onChange={(e) => setD({ ...d, genre: e.target.value })}>
                {genres.map((g) => (
                  <option key={g} value={g}>
                    {genreName(g)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label={t('dlg.main')}>
            <input inputMode="decimal" className={inputCls} value={d.main} onChange={(e) => setD({ ...d, main: e.target.value })} placeholder="—" />
          </Field>
          <Field label={t('dlg.complete')}>
            <input inputMode="decimal" className={inputCls} value={d.complete} onChange={(e) => setD({ ...d, complete: e.target.value })} placeholder="—" />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_8rem]">
          <Field label={t('dlg.status')}>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <Chip key={s} active={d.status === s} onClick={() => setD({ ...d, status: s })} color={STATUS_COLOR[s]}>
                  {t(`status.${s}`)}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label={t('dlg.played')}>
            <input inputMode="decimal" className={inputCls} value={d.played} onChange={(e) => setD({ ...d, played: e.target.value })} />
          </Field>
        </div>

        <Field label={t('dlg.tags')}>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <Chip
                key={m}
                active={d.tags.includes(m)}
                onClick={() => setD({ ...d, tags: d.tags.includes(m) ? d.tags.filter((x) => x !== m) : [...d.tags, m] })}
              >
                {d.tags.includes(m) && <Check size={14} />}
                {t(`mood.${m}`)}
              </Chip>
            ))}
          </div>
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {game && onDelete ? (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                onDelete(game.id)
                onClose()
              }}
            >
              <Trash2 size={15} /> {t('dlg.delete')}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              {t('dlg.cancel')}
            </Button>
            <Button type="submit" variant="primary" disabled={!d.title.trim()}>
              {game ? t('dlg.save') : t('dlg.add')}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  )
}
