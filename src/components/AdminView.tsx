import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowDownRight, ArrowUpRight, EyeOff, KeyRound, LogOut, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { delta, sampleDays, summarize, type Day, type Summary } from '../lib/metrics'
import { isOwner, setOwner } from '../lib/track'
import { Button, cx, inputCls, SectionHead } from './ui'

const KEY = 'backlog-zero:admin-key'
const ACCENT = '#d4ff3a'
const SERIES = '#338ced'
const PERIODS = [7, 30, 90] as const

const TXT = {
  es: {
    kicker: 'Modo personal',
    title: 'Métricas de uso',
    loginTitle: 'Panel privado',
    loginBody: 'Introduce la clave de administración (ADMIN_KEY) para ver las métricas reales de la web.',
    key: 'Clave',
    enter: 'Entrar',
    sample: 'Ver con datos de ejemplo',
    sampleBadge: 'Datos de ejemplo',
    sampleNote: 'Estás viendo datos sintéticos. Entra con la clave para ver los reales.',
    'err.unauthorized': 'Clave incorrecta.',
    'err.no_admin_key': 'Falta la variable ADMIN_KEY en Vercel.',
    'err.no_store': 'Falta conectar la base de datos (Upstash Redis) en Vercel.',
    'err.generic': 'No se han podido cargar las métricas.',
    days: '{n} días',
    refresh: 'Actualizar',
    logout: 'Salir',
    sessions: 'Sesiones',
    sessionsSub: '{n} nuevas · {r} recurrentes',
    avgTime: 'Tiempo activo medio',
    avgTimeSub: 'por sesión, con la pestaña visible',
    engaged: 'Tasa de interacción',
    engagedSub: 'sesiones que hacen algo más que mirar',
    returning: 'Visitantes recurrentes',
    returningSub: 'ya habían entrado antes',
    vsPrev: 'vs. {n} días anteriores',
    daily: 'Sesiones por día',
    dailySub: 'Total y con interacción',
    funnel: 'Embudo',
    funnelSub: 'De la visita a las estadísticas',
    'fun.sessions': 'Entran en la web',
    'fun.recommend': 'Ven recomendaciones',
    'fun.engaged': 'Interactúan',
    'fun.stats': 'Abren estadísticas',
    features: 'Funciones más usadas',
    featuresSub: '% de sesiones que usan cada una · usos totales',
    starts: 'Cómo empiezan',
    startsSub: 'Primera biblioteca de cada sesión',
    steamErr: '{n} importaciones de Steam fallidas',
    hours: 'Hora de la sesión',
    hoursSub: 'Hora de Madrid',
    devices: 'Dispositivo',
    langs: 'Idioma',
    refs: 'De dónde llegan',
    moods: 'Qué les apetece',
    weekly: 'Horas semanales elegidas',
    privacy: 'Sin cookies ni datos personales: solo se guardan totales por día. Se respeta Do Not Track.',
    exclude: 'No contar mis visitas en este navegador',
    empty: 'Aún no hay datos en este periodo.',
    'f.recommend': 'Recomendador',
    'f.mood': 'Elegir apetencia',
    'f.hours': 'Cambiar horas semanales',
    'f.reroll': 'Otras sugerencias',
    'f.playing': '“Empezar a jugar”',
    'f.library': 'Biblioteca',
    'f.status': 'Cambiar estado',
    'f.edit': 'Editar juego',
    'f.stats': 'Estadísticas',
    'f.lang': 'Cambiar idioma',
    'f.demo': 'Biblioteca de ejemplo',
    'f.steam': 'Importar de Steam',
    'f.manual': 'Añadir a mano',
    'k.mobile': 'Móvil',
    'k.desktop': 'Escritorio',
    'k.es': 'Español',
    'k.en': 'Inglés',
    'k.direct': 'Directo',
    'k.other': 'Otros',
    sess: 'sesiones',
  },
  en: {
    kicker: 'Owner mode',
    title: 'Usage metrics',
    loginTitle: 'Private dashboard',
    loginBody: 'Enter the admin key (ADMIN_KEY) to see the real site metrics.',
    key: 'Key',
    enter: 'Sign in',
    sample: 'View with sample data',
    sampleBadge: 'Sample data',
    sampleNote: 'You are looking at synthetic data. Sign in with the key to see the real numbers.',
    'err.unauthorized': 'Wrong key.',
    'err.no_admin_key': 'ADMIN_KEY is missing in Vercel.',
    'err.no_store': 'The database (Upstash Redis) is not connected in Vercel yet.',
    'err.generic': 'Could not load the metrics.',
    days: '{n} days',
    refresh: 'Refresh',
    logout: 'Sign out',
    sessions: 'Sessions',
    sessionsSub: '{n} new · {r} returning',
    avgTime: 'Avg. active time',
    avgTimeSub: 'per session, tab visible',
    engaged: 'Engagement rate',
    engagedSub: 'sessions that do more than look',
    returning: 'Returning visitors',
    returningSub: 'had visited before',
    vsPrev: 'vs. previous {n} days',
    daily: 'Sessions per day',
    dailySub: 'Total and engaged',
    funnel: 'Funnel',
    funnelSub: 'From visit to stats',
    'fun.sessions': 'Visit the site',
    'fun.recommend': 'See recommendations',
    'fun.engaged': 'Interact',
    'fun.stats': 'Open stats',
    features: 'Most used features',
    featuresSub: '% of sessions using each · total uses',
    starts: 'How they start',
    startsSub: 'First library of each session',
    steamErr: '{n} failed Steam imports',
    hours: 'Time of day',
    hoursSub: 'Madrid time',
    devices: 'Device',
    langs: 'Language',
    refs: 'Where they come from',
    moods: 'What they are in the mood for',
    weekly: 'Weekly hours chosen',
    privacy: 'No cookies or personal data: only daily totals are stored. Do Not Track is respected.',
    exclude: "Don't count my visits on this browser",
    empty: 'No data in this period yet.',
    'f.recommend': 'Recommender',
    'f.mood': 'Pick a mood',
    'f.hours': 'Change weekly hours',
    'f.reroll': 'Other suggestions',
    'f.playing': '“Start playing”',
    'f.library': 'Library',
    'f.status': 'Change status',
    'f.edit': 'Edit game',
    'f.stats': 'Stats',
    'f.lang': 'Switch language',
    'f.demo': 'Sample library',
    'f.steam': 'Steam import',
    'f.manual': 'Add manually',
    'k.mobile': 'Mobile',
    'k.desktop': 'Desktop',
    'k.es': 'Spanish',
    'k.en': 'English',
    'k.direct': 'Direct',
    'k.other': 'Other',
    sess: 'sessions',
  },
}
type K = keyof (typeof TXT)['es']

type Data = { now: Summary; prev: Summary; sample: boolean }

export function AdminView() {
  const { lang, num } = useI18n()
  const tx = (k: K, p?: Record<string, string | number>) => {
    let s: string = TXT[lang][k] ?? TXT.es[k]
    for (const [a, b] of Object.entries(p ?? {})) s = s.replaceAll(`{${a}}`, String(b))
    return s
  }
  const label = (k: string) => (TXT[lang] as Record<string, string>)[k] ?? k.replace(/^[a-z]\./, '')

  const [key, setKey] = useState(() => localStorage.getItem(KEY) ?? '')
  const [draft, setDraft] = useState('')
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>(30)
  const [raw, setRaw] = useState<{ days: Day[]; sample: boolean } | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [owner, setOwnerState] = useState(isOwner)

  useEffect(() => {
    document.title = 'Backlog Zero · Admin'
    let robots = document.querySelector<HTMLMetaElement>('meta[name=robots]')
    if (!robots) {
      robots = Object.assign(document.createElement('meta'), { name: 'robots' })
      document.head.append(robots)
    }
    robots.content = 'noindex'
  }, [])

  const load = useCallback(
    async (k: string) => {
      setLoading(true)
      setError('')
      try {
        const r = await fetch(`/api/metrics?days=${period * 2}`, { headers: { authorization: `Bearer ${k}` } })
        const d = await r.json().catch(() => ({ error: 'generic' }))
        if (!r.ok) {
          setError(['unauthorized', 'no_admin_key', 'no_store'].includes(d.error) ? d.error : 'generic')
          if (d.error === 'unauthorized') {
            localStorage.removeItem(KEY)
            setKey('')
          }
          return
        }
        localStorage.setItem(KEY, k)
        setKey(k)
        setOwner(true)
        setOwnerState(true)
        setRaw({ days: d.days, sample: false })
      } catch {
        setError('generic')
      } finally {
        setLoading(false)
      }
    },
    [period],
  )

  useEffect(() => {
    if (key) load(key)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period])

  const data: Data | null = useMemo(() => {
    if (!raw) return null
    const days = raw.sample ? sampleDays(period * 2) : raw.days
    const half = days.length - period
    return { now: summarize(days.slice(half)), prev: summarize(days.slice(0, half)), sample: raw.sample }
  }, [raw, period])

  if (!data) {
    return (
      <div className="mx-auto max-w-md py-10">
        <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <span className="mb-5 grid size-11 place-items-center rounded-2xl bg-accent/10 text-accent">
            <KeyRound size={20} />
          </span>
          <h1 className="font-display text-3xl font-bold">{tx('loginTitle')}</h1>
          <p className="mt-2 text-sm text-muted">{tx('loginBody')}</p>
          <form
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (draft.trim()) load(draft.trim())
            }}
          >
            <input type="password" autoComplete="current-password" className={inputCls} placeholder={tx('key')} aria-label={tx('key')} value={draft} onChange={(e) => setDraft(e.target.value)} />
            <Button variant="primary" type="submit" disabled={loading || !draft.trim()}>
              {tx('enter')}
            </Button>
          </form>
          {error && (
            <p role="alert" className="mt-3 text-sm text-[#ff8a8a]">
              {tx(`err.${error}` as K)}
            </p>
          )}
          <div className="my-6 h-px bg-line" />
          <Button variant="ghost" className="w-full" onClick={() => setRaw({ days: [], sample: true })}>
            <Sparkles size={16} />
            {tx('sample')}
          </Button>
        </div>
        <p className="mt-4 flex items-start gap-2 text-xs text-faint">
          <ShieldCheck size={14} className="mt-0.5 shrink-0" />
          {tx('privacy')}
        </p>
      </div>
    )
  }

  const { now, prev } = data
  const pct = (x: number) => `${num(x * 100)} %`
  const dur = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, '0')} s` : `${Math.round(s)} s`)
  const fmtDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short' })

  return (
    <div>
      <SectionHead kicker={tx('kicker')} title={tx('title')}>
        <div className="flex flex-wrap items-center gap-2">
          {data.sample && <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">{tx('sampleBadge')}</span>}
          <div className="flex rounded-xl border border-line p-0.5 text-sm" role="group">
            {PERIODS.map((p) => (
              <button key={p} onClick={() => setPeriod(p)} aria-pressed={period === p} className={cx('h-9 rounded-lg px-3 cursor-pointer', period === p ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink')}>
                {tx('days', { n: p })}
              </button>
            ))}
          </div>
          {!data.sample && (
            <Button size="sm" variant="ghost" onClick={() => load(key)} disabled={loading} aria-label={tx('refresh')}>
              <RefreshCw size={15} className={cx(loading && 'animate-spin')} />
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            aria-label={tx('logout')}
            onClick={() => {
              localStorage.removeItem(KEY)
              setKey('')
              setRaw(null)
            }}
          >
            <LogOut size={15} />
          </Button>
        </div>
      </SectionHead>

      {data.sample && <p className="-mt-4 mb-6 text-sm text-muted">{tx('sampleNote')}</p>}

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label={tx('sessions')} value={num(now.sessions)} sub={tx('sessionsSub', { n: num(now.newSessions), r: num(now.returning) })} d={delta(now.sessions, prev.sessions)} vs={tx('vsPrev', { n: period })} num={num} />
        <Kpi label={tx('avgTime')} value={now.sessions ? dur(now.avgSecs) : '—'} sub={tx('avgTimeSub')} d={delta(now.avgSecs, prev.avgSecs)} vs={tx('vsPrev', { n: period })} num={num} />
        <Kpi label={tx('engaged')} value={now.sessions ? pct(now.engagedRate) : '—'} sub={tx('engagedSub')} d={delta(now.engagedRate, prev.engagedRate)} vs={tx('vsPrev', { n: period })} num={num} />
        <Kpi label={tx('returning')} value={now.sessions ? pct(now.returningRate) : '—'} sub={tx('returningSub')} d={delta(now.returningRate, prev.returningRate)} vs={tx('vsPrev', { n: period })} num={num} />
      </div>

      {now.sessions === 0 ? (
        <p className="rounded-3xl border border-line bg-surface py-16 text-center text-muted">{tx('empty')}</p>
      ) : (
        <>
          <div className="mb-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Card title={tx('daily')} sub={tx('dailySub')}>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={now.series} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                    <defs>
                      <linearGradient id="gSess" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={SERIES} stopOpacity={0.35} />
                        <stop offset="100%" stopColor={SERIES} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="#262b39" />
                    <XAxis dataKey="date" tickFormatter={fmtDate} tickLine={false} axisLine={false} tick={{ fill: '#646b7d', fontSize: 12 }} minTickGap={24} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#646b7d', fontSize: 12 }} />
                    <Tooltip
                      cursor={{ stroke: '#646b7d', strokeDasharray: 3 }}
                      content={({ active, payload }) =>
                        active && payload?.length ? (
                          <Tip>
                            <p className="mb-1 text-faint">{fmtDate(String(payload[0].payload.date))}</p>
                            <p>
                              <Dot c={SERIES} /> {tx('sessions')}: <b>{payload[0].payload.sessions}</b>
                            </p>
                            <p>
                              <Dot c={ACCENT} /> {tx('fun.engaged')}: <b>{payload[0].payload.engaged}</b>
                            </p>
                          </Tip>
                        ) : null
                      }
                    />
                    <Area type="monotone" dataKey="sessions" stroke={SERIES} strokeWidth={2} fill="url(#gSess)" />
                    <Area type="monotone" dataKey="engaged" stroke={ACCENT} strokeWidth={2} fill="transparent" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title={tx('funnel')} sub={tx('funnelSub')}>
              <ol className="space-y-4">
                {now.funnel.map((s, i) => {
                  const p = now.sessions ? s.n / now.sessions : 0
                  const step = i > 0 && now.funnel[i - 1].n ? s.n / now.funnel[i - 1].n : null
                  return (
                    <li key={s.key}>
                      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                        <span>{tx(`fun.${s.key}` as K)}</span>
                        <span className="tabular-nums">
                          <b className="font-semibold">{num(s.n)}</b>
                          {step != null && <span className="ml-2 text-xs text-faint">{pct(Math.min(step, 1))}</span>}
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-surface-2">
                        <div className="h-full rounded-full" style={{ width: `${Math.min(p, 1) * 100}%`, background: i === 0 ? SERIES : ACCENT, opacity: 1 - i * 0.12 }} />
                      </div>
                    </li>
                  )
                })}
              </ol>
            </Card>
          </div>

          <div className="mb-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Card title={tx('features')} sub={tx('featuresSub')}>
              <ul className="space-y-3">
                {now.features.map((f) => (
                  <li key={f.key} className="grid grid-cols-[9.5rem_1fr_5.5rem] items-center gap-3 text-sm sm:grid-cols-[12rem_1fr_6rem]">
                    <span className="truncate">{label(`f.${f.key}`)}</span>
                    <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(f.pct, 1) * 100}%`, background: SERIES }} />
                    </div>
                    <span className="text-right tabular-nums">
                      {pct(f.pct)} <span className="text-xs text-faint">· {num(f.uses)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>

            <div className="grid gap-6">
              <Card title={tx('starts')} sub={tx('startsSub')}>
                <Shares items={now.starts.map((s) => ({ label: label(`f.${s.key}`), n: s.n }))} num={num} />
                {now.steamErrors > 0 && <p className="mt-4 text-xs text-[#d28e05]">{tx('steamErr', { n: now.steamErrors })}</p>}
              </Card>
              <Card title={tx('devices')}>
                <Shares items={now.devices.map((s) => ({ label: label(`k.${s.key}`), n: s.n }))} num={num} />
              </Card>
              <Card title={tx('langs')}>
                <Shares items={now.langs.map((s) => ({ label: label(`k.${s.key}`), n: s.n }))} num={num} />
              </Card>
            </div>
          </div>

          <div className="mb-6 grid gap-6 lg:grid-cols-3">
            <Card title={tx('refs')}>
              <Shares items={now.refs.slice(0, 6).map((s) => ({ label: label(`k.${s.key}`), n: s.n }))} num={num} />
            </Card>
            <Card title={tx('moods')}>
              <Shares items={now.moods.map((s) => ({ label: TXT_MOOD[lang][s.key] ?? s.key, n: s.n }))} num={num} />
            </Card>
            <Card title={tx('weekly')}>
              <Shares items={['1-5', '6-10', '11-20', '21-30'].map((k) => ({ label: `${k} h`, n: now.weekly.find((w) => w.key === k)?.n ?? 0 }))} num={num} keepOrder />
            </Card>
          </div>

          <Card title={tx('hours')} sub={tx('hoursSub')}>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={now.hours} margin={{ top: 4, right: 0, bottom: 0, left: -28 }} barCategoryGap={3}>
                  <XAxis dataKey="h" tickLine={false} axisLine={false} tick={{ fill: '#646b7d', fontSize: 11 }} interval={2} tickFormatter={(h) => `${h}h`} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#646b7d', fontSize: 11 }} />
                  <Tooltip
                    cursor={{ fill: 'rgb(255 255 255 / 0.04)' }}
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <Tip>
                          {String(payload[0].payload.h).padStart(2, '0')}:00 · <b>{payload[0].payload.n}</b> {tx('sess')}
                        </Tip>
                      ) : null
                    }
                  />
                  <Bar dataKey="n" fill={SERIES} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}

      <div className="mt-6 flex flex-col gap-3 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2">
          <ShieldCheck size={14} className="mt-0.5 shrink-0" />
          {tx('privacy')}
        </p>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={owner}
            onChange={(e) => {
              setOwner(e.target.checked)
              setOwnerState(e.target.checked)
            }}
            className="accent-[var(--color-accent)]"
          />
          <EyeOff size={14} />
          {tx('exclude')}
        </label>
      </div>
    </div>
  )
}

const TXT_MOOD: Record<'es' | 'en', Record<string, string>> = {
  es: { corto: 'Algo corto', historia: 'Buena historia', relajado: 'Relajado', coop: 'Cooperativo', competitivo: 'Competitivo', reto: 'Un reto' },
  en: { corto: 'Something short', historia: 'Good story', relajado: 'Chill', coop: 'Co-op', competitivo: 'Competitive', reto: 'A challenge' },
}

function Kpi({ label, value, sub, d, vs, num }: { label: string; value: string; sub: string; d: number | null; vs: string; num: (n: number, digits?: number) => string }) {
  const up = d != null && d >= 0
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-faint">{label}</p>
      <p className="mt-2 font-display text-2xl font-bold tabular-nums whitespace-nowrap sm:text-4xl">{value}</p>
      <p className="mt-1 text-xs text-muted">{sub}</p>
      {d != null && (
        <p className="mt-3 flex items-center gap-1 text-xs" title={vs}>
          <span className={cx('flex items-center whitespace-nowrap font-semibold', up ? 'text-[#00a888]' : 'text-[#ff8a8a]')}>
            {up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {num(Math.abs(d) * 100)} %
          </span>
          <span className="hidden text-faint sm:inline">{vs}</span>
        </p>
      )}
    </div>
  )
}

function Card({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        {sub && <p className="text-sm text-faint">{sub}</p>}
      </div>
      {children}
    </section>
  )
}

function Shares({ items, num, keepOrder }: { items: { label: string; n: number }[]; num: (n: number, digits?: number) => string; keepOrder?: boolean }) {
  const total = items.reduce((a, b) => a + b.n, 0)
  const max = Math.max(...items.map((x) => x.n), 1)
  const list = keepOrder ? items : [...items].sort((a, b) => b.n - a.n)
  if (!total) return <p className="text-sm text-faint">—</p>
  return (
    <ul className="space-y-2.5">
      {list.map((x) => (
        <li key={x.label} className="text-sm">
          <div className="mb-1 flex justify-between gap-2">
            <span className="truncate text-muted">{x.label}</span>
            <span className="tabular-nums">{num((x.n / total) * 100)} %</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-accent" style={{ width: `${(x.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

const Tip = ({ children }: { children: ReactNode }) => <div className="rounded-xl border border-line bg-bg/95 px-3 py-2 text-xs shadow-xl">{children}</div>
const Dot = ({ c }: { c: string }) => <span className="mr-1 inline-block size-2 rounded-full" style={{ background: c }} />
