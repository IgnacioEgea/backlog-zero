import { useMemo, useState } from 'react'
import { Check, Dices, Info, Play } from 'lucide-react'
import type { Library } from '../lib/store'
import { MOODS, type Mood } from '../lib/types'
import { recommend, type Reason } from '../lib/recommend'
import { useI18n } from '../lib/i18n'
import { hoursBucket, track } from '../lib/track'
import { Button, Chip, Cover, SectionHead, StatusDot } from './ui'

export function RecommenderView({ lib }: { lib: Library }) {
  const { t, hours, genre } = useI18n()
  const [moods, setMoods] = useState<Mood[]>([])
  const [seed, setSeed] = useState(0)
  const recs = useMemo(() => recommend(lib.games, lib.weeklyHours, moods, seed), [lib.games, lib.weeklyHours, moods, seed])

  const render = (r: Reason) => {
    const p: Record<string, string | number> = { ...r.params }
    for (const [k, v] of Object.entries(r.hours ?? {})) p[k] = hours(v)
    if (r.moods) p.m = r.moods.map((m) => t(`mood.${m}`).toLowerCase()).join(', ')
    return t(r.key, p)
  }

  return (
    <div>
      <SectionHead kicker={t('play.kicker')} title={t('play.title')} />

      <div className="mb-10 grid gap-6 rounded-3xl border border-line bg-surface p-5 sm:p-7 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <div>
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-faint">{t('play.hours')}</span>
            <span className="font-display text-3xl font-bold tabular-nums">{hours(lib.weeklyHours)}</span>
          </div>
          <input
            type="range"
            min={1}
            max={30}
            step={1}
            value={lib.weeklyHours}
            onChange={(e) => lib.setWeeklyHours(Number(e.target.value))}
            onPointerUp={() => track('hours', hoursBucket(lib.weeklyHours))}
            onKeyUp={() => track('hours', hoursBucket(lib.weeklyHours))}
            className="w-full"
            aria-label={t('play.hours')}
          />
          <div className="mt-1 flex justify-between text-xs text-faint">
            <span>1 h</span>
            <span>30 h</span>
          </div>
        </div>
        <div>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-faint">{t('play.mood')}</span>
            <span className="text-xs text-faint">{t('play.moodHint')}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <Chip key={m} active={moods.includes(m)} onClick={() => {
                  if (!moods.includes(m)) track('mood', m)
                  setMoods(moods.includes(m) ? moods.filter((x) => x !== m) : [...moods, m])
                }}>
                {moods.includes(m) && <Check size={14} />}
                {t(`mood.${m}`)}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      {recs.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line py-16 text-center text-muted">{t('play.empty')}</p>
      ) : (
        <>
          <ol className="grid gap-5 lg:grid-cols-3">
            {recs.map((r, i) => (
              <li
                key={r.game.id}
                className={`flex flex-col overflow-hidden rounded-3xl border bg-surface ${i === 0 ? 'border-accent/60 shadow-[0_0_0_1px_rgb(212_255_58/0.15),0_30px_60px_-30px_rgb(212_255_58/0.25)]' : 'border-line'}`}
              >
                <div className="relative">
                  <Cover game={r.game} />
                  <span className="absolute left-3 top-3 grid size-9 place-items-center rounded-full bg-black/70 font-display text-lg font-bold backdrop-blur">{i + 1}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">{render(r.headline)}</p>
                  <h3 className="mt-1 font-display text-2xl font-bold leading-tight">{r.game.title}</h3>
                  <p className="mt-1 flex items-center gap-2 text-sm text-muted">
                    <StatusDot status={r.game.status} /> {t(`status.${r.game.status}`)} · {genre(r.game.genre)}
                  </p>
                  <ul className="mt-4 flex-1 space-y-2 text-sm text-ink/90">
                    {r.reasons.map((x, j) => (
                      <li key={j} className="flex gap-2">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-faint" />
                        {render(x)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5">
                    {r.game.status === 'jugando' ? (
                      <span className="inline-flex h-9 items-center gap-2 text-sm text-muted">
                        <Play size={14} /> {t('play.started')}
                      </span>
                    ) : (
                      <Button size="sm" variant={i === 0 ? 'primary' : 'outline'} onClick={() => {
                        lib.updateGame(r.game.id, { status: 'jugando' })
                        track('playing')
                      }}>
                        <Play size={14} /> {t('play.start')}
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <Button
              onClick={() => {
                setSeed((s) => s + 1)
                track('reroll')
              }}
            >
              <Dices size={16} /> {t('play.reroll')}
            </Button>
            <p className="flex max-w-2xl gap-2 text-sm text-faint">
              <Info size={16} className="mt-0.5 shrink-0" />
              <span>
                <strong className="font-medium text-muted">{t('play.how')}.</strong> {t('play.howBody')}
              </span>
            </p>
          </div>
        </>
      )}
    </div>
  )
}
