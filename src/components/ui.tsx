import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { Game, Status } from '../lib/types'
import { useI18n } from '../lib/i18n'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'outline' | 'danger'; size?: 'sm' | 'md' }
export function Button({ variant = 'outline', size = 'md', className, ...p }: BtnProps) {
  return (
    <button
      {...p}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap',
        size === 'sm' ? 'h-9 px-3 text-sm' : 'h-11 px-4 text-sm',
        variant === 'primary' && 'bg-accent text-accent-ink hover:bg-[#e2ff6e]',
        variant === 'outline' && 'border border-line bg-surface hover:bg-surface-2 text-ink',
        variant === 'ghost' && 'text-muted hover:text-ink hover:bg-surface-2',
        variant === 'danger' && 'border border-[#5a2a2a] text-[#ff8a8a] hover:bg-[#2a1515]',
        className,
      )}
    />
  )
}

export const STATUS_COLOR: Record<Status, string> = {
  pendiente: 'var(--color-st-pendiente)',
  jugando: 'var(--color-st-jugando)',
  terminado: 'var(--color-st-terminado)',
  abandonado: 'var(--color-st-abandonado)',
}

export function StatusDot({ status, className }: { status: Status; className?: string }) {
  return <span aria-hidden className={cx('inline-block size-2 rounded-full shrink-0', className)} style={{ background: STATUS_COLOR[status] }} />
}

const steamUrls = (appid: number) => [
  `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`,
  `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/header.jpg`,
]

function hash(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0
  return Math.abs(h)
}

/** Portada de Steam (460×215) con degradado generado como respaldo. */
export function Cover({ game, className, compact }: { game: Pick<Game, 'title' | 'appid'>; className?: string; compact?: boolean }) {
  const urls = game.appid ? steamUrls(game.appid) : []
  const [i, setI] = useState(0)
  useEffect(() => setI(0), [game.appid])
  const h = hash(game.title)
  const hue = h % 360
  return (
    <div className={cx('relative aspect-[460/215] overflow-hidden bg-surface-2', className)}>
      {i < urls.length ? (
        <img src={urls[i]} alt="" loading="lazy" onError={() => setI(i + 1)} className="absolute inset-0 size-full object-cover" />
      ) : (
        <div
          className="absolute inset-0 flex items-end p-3"
          style={{ background: `linear-gradient(135deg, hsl(${hue} 45% 22%), hsl(${(hue + 50) % 360} 55% 12%))` }}
        >
          {!compact && <span className="font-display text-lg font-bold leading-tight text-white/90 line-clamp-2">{game.title}</span>}
        </div>
      )}
    </div>
  )
}

export function Dialog({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  const { t } = useI18n()
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={cx('w-full max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-line bg-surface p-5 sm:p-7 shadow-2xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-full p-2 text-muted hover:bg-surface-2 hover:text-ink cursor-pointer" aria-label={t('dlg.close')}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Chip({ active, onClick, children, color }: { active: boolean; onClick: () => void; children: ReactNode; color?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'inline-flex items-center gap-2 rounded-full border px-3.5 h-9 text-sm transition-colors cursor-pointer whitespace-nowrap',
        active ? 'border-accent bg-accent/10 text-ink' : 'border-line text-muted hover:text-ink hover:border-faint',
      )}
    >
      {color && <span className="size-2 rounded-full" style={{ background: color }} />}
      {children}
    </button>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-faint">{label}</span>
      {children}
    </label>
  )
}

export const inputCls =
  'w-full h-11 rounded-xl border border-line bg-bg px-3.5 text-sm text-ink placeholder:text-faint focus:outline-none focus:border-accent'

export function SectionHead({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">{kicker}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">{title}</h1>
      </div>
      {children}
    </div>
  )
}

export function useStatusLabel() {
  const { t } = useI18n()
  return (s: Status) => t(`status.${s}`)
}
