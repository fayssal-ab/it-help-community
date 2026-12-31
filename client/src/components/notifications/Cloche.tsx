/** Cloche de la barre du haut et son panneau. Rien pour un visiteur. */
import { useEffect, useId, useRef, useState, type FocusEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { useMobile } from '../../hooks/useMobile'
import { compter } from '../../utils/format'
import { Icon } from '../Icon'
import { Illustration } from '../Pictos'
import LigneNotification from './LigneNotification'
import { useNonLues, useSuiviNotifications } from './nonLues'
import { useListe } from './useListe'

export default function Cloche() {
  const { user } = useAuth()
  return user && <ClocheMembre key={user.id} />
}

function ClocheMembre() {
  useSuiviNotifications()
  const nonLues = useNonLues()
  const [ouvert, setOuvert] = useState(false)
  const mobile = useMobile()
  const surPlace = useLocation().pathname === '/notifications'
  const zone = useRef<HTMLDivElement>(null)
  const bouton = useRef<HTMLButtonElement>(null)
  const id = useId()

  useEffect(() => {
    if (!ouvert) return
    const dehors = (e: PointerEvent) => { if (!zone.current?.contains(e.target as Node)) setOuvert(false) }
    const clavier = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOuvert(false)
      bouton.current?.focus()
    }
    document.addEventListener('pointerdown', dehors)
    document.addEventListener('keydown', clavier)
    return () => {
      document.removeEventListener('pointerdown', dehors)
      document.removeEventListener('keydown', clavier)
    }
  }, [ouvert])

  // Tabulation hors du panneau : il se ferme, le focus continue sa route
  function sortie(e: FocusEvent) {
    if (e.relatedTarget && !zone.current?.contains(e.relatedTarget)) setOuvert(false)
  }

  const label = nonLues ? `Notifications, ${compter(nonLues, 'non lue')}` : 'Notifications'
  const pastille = nonLues > 0 && <span key={nonLues} aria-hidden="true" className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#b91c1c] px-1 text-mini leading-none font-semibold text-white tabular-nums ring-2 ring-fond">{nonLues > 99 ? '99+' : nonLues}</span>
  // Sur téléphone, les notifications ont leur page : tout l'écran, et « Précédent » en sort
  if (mobile) return <Link to="/notifications" className={`rond ${surPlace ? 'bg-accent-fond text-accent' : ''}`} aria-label={label} aria-current={surPlace ? 'page' : undefined}><Icon name="cloche" className="size-5" plein={surPlace} />{pastille}</Link>

  return (
    <div ref={zone} className="relative" onBlur={sortie}>
      <button ref={bouton} type="button" className="rond" aria-haspopup="dialog" aria-expanded={ouvert} aria-controls={ouvert ? id : undefined}
        aria-label={label} onClick={() => setOuvert(!ouvert)}>
        <Icon name="cloche" className="size-5" plein={ouvert} />
        {pastille}
      </button>
      {ouvert && <Panneau id={id} nonLues={nonLues} onFermer={() => { setOuvert(false); bouton.current?.focus({ preventScroll: true }) }} />}
    </div>
  )
}

function Panneau({ id, nonLues, onFermer }: { id: string; nonLues: number; onFermer: () => void }) {
  const [seules, setSeules] = useState(false)
  const { data, error, loading, reload, echec, toutMarquer, marquer, estLue } = useListe({ nonLues: seules })
  const premier = useRef<HTMLButtonElement>(null)
  useEffect(() => { premier.current?.focus({ preventScroll: true }) }, [])
  const liste = data?.notifications.filter((n) => !seules || !estLue(n)) ?? []

  return (
    <div id={id} role="dialog" aria-label="Notifications"
      className="menu absolute top-full right-0 z-50 mt-2 flex max-h-[min(40rem,calc(100dvh-5rem))] w-[23rem] flex-col">
      <header className="flex items-center justify-between gap-3 px-2 pt-1">
        <h2 className="titre-page">Notifications</h2>
        {nonLues > 0 && <button type="button" className="action min-h-10 text-accent hover:underline" onClick={toutMarquer}>Tout marquer comme lu</button>}
      </header>
      <div role="group" aria-label="Notifications affichées" className="flex gap-1 px-2 py-2">
        {[false, true].map((v) => (
          <button key={String(v)} ref={v ? undefined : premier} type="button" aria-pressed={seules === v} onClick={() => setSeules(v)}
            className="min-h-9 rounded-full px-3.5 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 aria-pressed:bg-accent-fond aria-pressed:text-accent">{v ? 'Non lues' : 'Toutes'}</button>
        ))}
      </div>
      {echec && <p role="alert" className="erreur px-2 pb-2">{echec}</p>}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {loading ? <Attente />
          : error || !data ? <div className="px-2 py-4 text-sm"><p role="alert" className="text-danger">{error ?? 'Réponse du serveur illisible'}</p><button type="button" className="btn btn-petit mt-3" onClick={reload}>Réessayer</button></div>
          : liste.length === 0 ? <div className="px-4 py-6 text-center"><Illustration name="notifications" className="mx-auto mb-3 h-24" /><p className="text-sm font-medium">{seules ? 'Vous avez tout lu' : 'Aucune notification'}</p></div>
          : <ul>{liste.map((n) => <li key={n._id}><LigneNotification notification={n} lue={estLue(n)} onOuvrir={(cle) => { marquer(cle); onFermer() }} /></li>)}</ul>}
      </div>
      <Link to="/notifications" onClick={onFermer} className="mt-1 grid min-h-10 shrink-0 place-items-center rounded-lg text-sm font-medium text-accent transition-colors hover:bg-surface-2">Tout voir</Link>
    </div>
  )
}

function Attente() {
  return (
    <div role="status" className="space-y-1">
      <span className="sr-only">Chargement…</span>
      {['w-4/5', 'w-3/5', 'w-2/3', 'w-3/4'].map((l) => (
        <div key={l} aria-hidden="true" className="flex gap-3 p-2 motion-safe:animate-pulse">
          <span className="size-9 shrink-0 rounded-full bg-surface-2" />
          <span className="flex-1 space-y-2 pt-1"><span className={`block h-3 rounded bg-surface-2 ${l}`} /><span className="block h-3 w-1/3 rounded bg-surface-2" /></span>
        </div>
      ))}
    </div>
  )
}
