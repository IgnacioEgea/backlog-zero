import { useState } from 'react'
import { Loader2, ShieldCheck } from 'lucide-react'
import { findInCatalog } from '../data/catalog'
import { uid } from '../lib/store'
import type { Game, Status } from '../lib/types'
import { useI18n, type I18nKey } from '../lib/i18n'
import { Button, Dialog, inputCls } from './ui'
import { track } from '../lib/track'

interface SteamGame {
  appid: number
  name: string
  hours: number
  lastPlayed: number | null
}

/** Deduce un estado razonable a partir de las horas y la última partida. */
function guessStatus(g: SteamGame, main?: number): Status {
  if (main && g.hours >= main) return 'terminado'
  if (g.lastPlayed && Date.now() - g.lastPlayed < 60 * 86_400_000 && g.hours >= 1) return 'jugando'
  return 'pendiente'
}

export function SteamDialog({ open, onClose, onImport }: { open: boolean; onClose: () => void; onImport: (g: Game[]) => number }) {
  const { t } = useI18n()
  const [profile, setProfile] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [msg, setMsg] = useState('')

  const run = async () => {
    setState('loading')
    try {
      const r = await fetch(`/api/steam?profile=${encodeURIComponent(profile)}`)
      const data = await r.json().catch(() => ({ error: 'generic' }))
      if (!r.ok) {
        const known = ['not_configured', 'profile_not_found', 'private_profile']
        setMsg(t(`steam.err.${known.includes(data.error) ? data.error : 'generic'}` as I18nKey))
        setState('error')
        track('steam_error')
        return
      }
      const now = new Date().toISOString()
      const games: Game[] = (data.games as SteamGame[]).map((s) => {
        const c = findInCatalog(s.appid, s.name)
        return {
          id: uid(),
          title: c?.title ?? s.name,
          appid: s.appid,
          genre: c?.genre ?? 'Sin clasificar',
          main: c?.main,
          complete: c?.complete,
          tags: c?.tags ?? [],
          endless: c?.endless,
          status: guessStatus(s, c?.main),
          playedHours: s.hours,
          addedAt: now,
          updatedAt: now,
          source: 'steam',
        }
      })
      const added = onImport(games)
      track('steam')
      setMsg(t('steam.done', { n: added, m: games.filter((g) => g.main != null).length }))
      setState('done')
    } catch {
      setMsg(t('steam.err.generic'))
      setState('error')
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        onClose()
        setState('idle')
      }}
      title={t('steam.title')}
    >
      <p className="mb-5 text-sm text-muted">{t('steam.body')}</p>
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          if (profile.trim()) run()
        }}
      >
        <input className={inputCls} value={profile} onChange={(e) => setProfile(e.target.value)} placeholder={t('steam.ph')} autoFocus />
        <Button variant="primary" type="submit" disabled={!profile.trim() || state === 'loading'}>
          {state === 'loading' ? <Loader2 size={16} className="animate-spin" /> : null}
          {state === 'loading' ? t('steam.loading') : t('steam.go')}
        </Button>
      </form>
      {msg && state !== 'loading' && (
        <p className={`mt-4 rounded-xl border p-3 text-sm ${state === 'error' ? 'border-[#5a3a12] bg-[#2a1d0a] text-[#ffc46b]' : 'border-[#1d4a3f] bg-[#0c2620] text-[#6fe0c4]'}`}>
          {msg}
        </p>
      )}
      <p className="mt-5 flex items-center gap-2 text-xs text-faint">
        <ShieldCheck size={14} /> {t('steam.privacy')}
      </p>
    </Dialog>
  )
}
