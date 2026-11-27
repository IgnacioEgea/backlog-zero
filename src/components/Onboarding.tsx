import { ArrowRight, Download, PenLine, Sparkles } from 'lucide-react'
import { CATALOG } from '../data/catalog'
import { useI18n } from '../lib/i18n'
import { Cover } from './ui'

const wall = ['Hades', 'Outer Wilds', 'Disco Elysium', 'Hollow Knight', 'Celeste', "Baldur's Gate 3", 'Elden Ring', 'Stardew Valley', 'Portal 2', 'Inscryption', 'Return of the Obra Dinn', 'Balatro']
  .map((t) => CATALOG.find((c) => c.title === t)!)
  .filter(Boolean)

export function Onboarding({ onDemo, onSteam, onManual }: { onDemo: () => void; onSteam: () => void; onManual: () => void }) {
  const { t } = useI18n()
  return (
    <section className="grid items-center gap-12 py-6 lg:grid-cols-[1.05fr_1fr] lg:py-12">
      <div>
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-accent">{t('hero.kicker')}</p>
        <h1 className="font-display text-5xl font-extrabold leading-[0.95] sm:text-6xl xl:text-7xl">{t('hero.title')}</h1>
        <p className="mt-6 max-w-xl text-lg text-muted">{t('hero.body')}</p>

        <button
          onClick={onDemo}
          className="group mt-10 flex w-full max-w-xl items-center gap-4 rounded-2xl bg-accent p-5 text-left text-accent-ink transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <Sparkles size={22} />
          <span className="flex-1">
            <span className="block font-semibold">{t('hero.demo')}</span>
            <span className="block text-sm opacity-70">{t('hero.demoHint')}</span>
          </span>
          <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
        </button>

        <div className="mt-3 grid max-w-xl gap-3 sm:grid-cols-2">
          <OptionCard icon={<Download size={18} />} title={t('hero.steam')} hint={t('hero.steamHint')} onClick={onSteam} />
          <OptionCard icon={<PenLine size={18} />} title={t('hero.manual')} hint={t('hero.manualHint')} onClick={onManual} />
        </div>
      </div>

      <div aria-hidden className="relative hidden h-[34rem] overflow-hidden lg:block [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)]">
        <div className="grid -rotate-6 scale-110 grid-cols-2 gap-4 pt-6">
          {wall.map((g, i) => (
            <div key={g.title} className={i % 2 ? 'translate-y-10' : ''}>
              <Cover game={g} className="rounded-xl border border-white/5 shadow-2xl" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function OptionCard({ icon, title, hint, onClick }: { icon: React.ReactNode; title: string; hint: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-faint hover:bg-surface-2 cursor-pointer">
      <span className="mt-0.5 text-accent">{icon}</span>
      <span>
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-muted">{hint}</span>
      </span>
    </button>
  )
}
