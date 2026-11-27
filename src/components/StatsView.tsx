import { useMemo, useState, type ReactNode } from 'react'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Table2, BarChart3 } from 'lucide-react'
import type { Library } from '../lib/store'
import { computeStats, finishDate } from '../lib/stats'
import { remainingHours } from '../lib/recommend'
import { STATUSES } from '../lib/types'
import { useI18n } from '../lib/i18n'
import { Cover, SectionHead, STATUS_COLOR } from './ui'

const SERIES = '#338ced'
const PACES = [2, 5, 10, 15, 20, 30]

export function StatsView({ lib }: { lib: Library }) {
  const { t, hours, num, genre, lang } = useI18n()
  const s = useMemo(() => computeStats(lib.games, lib.weeklyHours), [lib.games, lib.weeklyHours])
  const [genreTable, setGenreTable] = useState(false)

  if (!lib.games.length) return <p className="py-16 text-center text-muted">{t('stats.empty')}</p>

  const date = finishDate(s.weeks)
  const dateStr = date?.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { month: 'long', year: 'numeric' })
  const yearsStr = num(s.years, s.years < 10 ? 1 : 0)
  const genreData = s.byGenre.map((g) => ({ ...g, label: genre(g.genre) }))
  const whatIf = PACES.map((p) => ({ pace: p, label: `${p} h`, years: Math.round((s.pendingHours / p / 52) * 10) / 10 }))
  const total = lib.games.length

  return (
    <div>
      <SectionHead kicker={t('stats.kicker')} title={t('stats.title')} />

      {/* Titular */}
      <section className="relative mb-6 overflow-hidden rounded-3xl border border-line bg-surface p-6 sm:p-10">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-accent/10 blur-3xl" />
        {s.pendingHours === 0 ? (
          <p className="font-display text-4xl font-bold">{t('stats.never.done')}</p>
        ) : (
          <div className="relative grid gap-8 lg:grid-cols-[1fr_18rem] lg:items-end">
            <div>
              <p className="text-lg text-muted">{t('stats.headline', { w: hours(lib.weeklyHours) })}</p>
              <p className="mt-2 font-display text-7xl font-extrabold leading-none text-accent sm:text-8xl tabular-nums">
                {t('stats.headlineYears', { n: yearsStr })}
              </p>
              {dateStr && <p className="mt-4 text-muted">{t('stats.headlineDate', { d: dateStr })}</p>}
            </div>
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-faint">{t('stats.rate')}</span>
                <span className="font-display text-2xl font-bold tabular-nums">{t('stats.perWeek', { h: hours(lib.weeklyHours) })}</span>
              </div>
              <input type="range" min={1} max={30} value={lib.weeklyHours} onChange={(e) => lib.setWeeklyHours(Number(e.target.value))} className="w-full" aria-label={t('stats.rate')} />
            </div>
          </div>
        )}
      </section>

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label={t('stats.pending')} value={hours(Math.round(s.pendingHours))} sub={t('stats.pendingSub', { n: s.backlogCount })} />
        <Kpi label={t('stats.years')} value={isFinite(s.years) ? yearsStr : '—'} sub={t('stats.perWeek', { h: hours(lib.weeklyHours) })} />
        <Kpi
          label={t('stats.finishRate')}
          value={s.closed ? `${num(s.finishRate * 100)} %` : '—'}
          sub={t('stats.finishRateSub', { a: lib.games.filter((g) => g.status === 'terminado').length, b: s.closed })}
        />
        <Kpi label={t('stats.never')} value={String(s.neverPlayed)} sub={t('stats.neverSub')} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Género */}
        <Card
          title={t('stats.byGenre')}
          sub={t('stats.byGenreSub')}
          action={
            <button onClick={() => setGenreTable(!genreTable)} className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-muted hover:bg-surface-2 hover:text-ink cursor-pointer">
              {genreTable ? <BarChart3 size={14} /> : <Table2 size={14} />}
              {genreTable ? t('stats.chart') : t('stats.table')}
            </button>
          }
        >
          {genreTable ? (
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-faint">
                <tr>
                  <th className="py-2 font-medium">{t('dlg.genre')}</th>
                  <th className="py-2 text-right font-medium">{t('stats.games')}</th>
                  <th className="py-2 text-right font-medium">{t('stats.hours')}</th>
                </tr>
              </thead>
              <tbody>
                {genreData.map((g) => (
                  <tr key={g.genre} className="border-t border-line">
                    <td className="py-2">{g.label}</td>
                    <td className="py-2 text-right tabular-nums text-muted">{g.count}</td>
                    <td className="py-2 text-right tabular-nums">{num(g.hours)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ height: Math.max(180, genreData.length * 38) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={genreData} layout="vertical" margin={{ top: 0, right: 48, bottom: 0, left: 0 }} barCategoryGap={8}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="label" width={110} tickLine={false} axisLine={false} tick={{ fill: '#9aa1b2', fontSize: 13 }} />
                  <Tooltip cursor={{ fill: 'rgb(255 255 255 / 0.04)' }} content={<GenreTip t={t} num={num} />} />
                  <Bar dataKey="hours" fill={SERIES} radius={[0, 4, 4, 0]} label={{ position: 'right', fill: '#eef0f5', fontSize: 12, formatter: (v: unknown) => `${num(Number(v))} h` }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <div className="grid gap-6">
          {/* Estado */}
          <Card title={t('stats.byStatus')} sub={t('lib.count', { n: total })}>
            <div className="flex h-4 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={s.byStatus.map((x) => `${t(`status.${x.status}`)}: ${x.count}`).join(', ')}>
              {s.byStatus
                .filter((x) => x.count)
                .map((x) => (
                  <div key={x.status} title={`${t(`status.${x.status}`)}: ${x.count}`} style={{ width: `${(x.count / total) * 100}%`, background: STATUS_COLOR[x.status] }} />
                ))}
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-3">
              {STATUSES.map((st) => {
                const c = s.byStatus.find((x) => x.status === st)!.count
                return (
                  <li key={st} className="flex items-center gap-2.5 text-sm">
                    <span className="size-2.5 rounded-sm" style={{ background: STATUS_COLOR[st] }} />
                    <span className="text-muted">{t(`status.${st}`)}</span>
                    <span className="ml-auto tabular-nums">{c}</span>
                    <span className="w-10 text-right text-xs tabular-nums text-faint">{num((c / total) * 100)} %</span>
                  </li>
                )
              })}
            </ul>
          </Card>

          {/* ¿Y si...? */}
          <Card title={t('stats.whatIf')} sub={t('stats.whatIfSub')}>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={whatIf} margin={{ top: 20, right: 0, bottom: 0, left: 0 }} barCategoryGap={10}>
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#9aa1b2', fontSize: 12 }} />
                  <YAxis hide />
                  <Tooltip cursor={{ fill: 'rgb(255 255 255 / 0.04)' }} content={<PaceTip t={t} num={num} hours={hours} />} />
                  <Bar
                    dataKey="years"
                    radius={[4, 4, 0, 0]}
                    label={{ position: 'top', fill: '#eef0f5', fontSize: 12, formatter: (v: unknown) => num(Number(v), 1) }}
                  >
                    {whatIf.map((w) => (
                      <Cell key={w.pace} fill={w.pace === closestPace(lib.weeklyHours) ? '#d4ff3a' : '#3a4256'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      {/* Los que más pesan */}
      {s.biggest.length > 0 && (
        <Card title={t('stats.heaviest')} sub={t('stats.heaviestSub')} className="mt-6">
          <ul className="space-y-3">
            {s.biggest.map((g) => {
              const r = remainingHours(g) ?? 0
              const max = remainingHours(s.biggest[0]) ?? 1
              return (
                <li key={g.id} className="flex items-center gap-4">
                  <Cover game={g} compact className="w-24 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex justify-between gap-3 text-sm">
                      <span className="truncate font-medium">{g.title}</span>
                      <span className="whitespace-nowrap tabular-nums text-muted">{hours(Math.round(r))}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full" style={{ width: `${(r / max) * 100}%`, background: SERIES }} />
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      {(s.unknown > 0 || s.endless > 0) && (
        <p className="mt-6 text-sm text-faint">
          {s.unknown > 0 && t('stats.unknown', { n: s.unknown })} {s.endless > 0 && t('stats.endless', { n: s.endless })}
        </p>
      )}
    </div>
  )
}

const closestPace = (w: number) => PACES.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a))

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-faint">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold tabular-nums sm:text-4xl">{value}</p>
      <p className="mt-1 text-sm text-muted">{sub}</p>
    </div>
  )
}

function Card({ title, sub, children, action, className = '' }: { title: string; sub?: string; children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-line bg-surface p-5 sm:p-6 ${className}`}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">{title}</h2>
          {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

type TipProps = { active?: boolean; payload?: { payload: Record<string, number | string> }[] }

function GenreTip({ active, payload, t, num }: TipProps & { t: ReturnType<typeof useI18n>['t']; num: ReturnType<typeof useI18n>['num'] }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm shadow-xl">
      <p className="font-medium">{d.label}</p>
      <p className="text-muted">
        {num(Number(d.hours))} {t('stats.hours')} · {d.count} {t('stats.games')}
      </p>
    </div>
  )
}

function PaceTip({ active, payload, t, num, hours }: TipProps & Pick<ReturnType<typeof useI18n>, 't' | 'num' | 'hours'>) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm shadow-xl">
      <p className="font-medium">{t('stats.perWeek', { h: hours(Number(d.pace)) })}</p>
      <p className="text-muted">{t('stats.headlineYears', { n: num(Number(d.years), 1) })}</p>
    </div>
  )
}
