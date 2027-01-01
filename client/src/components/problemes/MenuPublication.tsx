/** Le menu « … » d'une publication : lien, signet, lecture, et la gestion pour qui en a le droit. */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { marquer } from '../../api/social'
import { useAuth } from '../../auth/AuthContext'
import { useMobile } from '../../hooks/useMobile'
import type { Probleme } from '../../types'
import { peutGerer } from '../../utils/problemes'
import Feuille from '../commun/Feuille'
import { Icon, type IconName } from '../Icon'
import SupprimerProbleme from './SupprimerProbleme'

interface Props {
  probleme: Probleme
  onCopier: () => void
  annoncer: (message: string) => void
  onSupprime: () => void
  onSignet?: (signet: boolean) => void
}

export default function MenuPublication({ probleme: p, onCopier, annoncer, onSupprime, onSignet }: Props) {
  const { user } = useAuth()
  const [signet, setSignet] = useState(Boolean(p.signet))
  const [ouvert, setOuvert] = useState(false)
  const [suppression, setSuppression] = useState(false)
  const mobile = useMobile()
  const cadre = useRef<HTMLDivElement>(null)
  const bouton = useRef<HTMLButtonElement>(null)
  const chemin = `/problemes/${p._id}`

  useEffect(() => {
    if (!ouvert || mobile) return
    cadre.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true })
    const dehors = (e: PointerEvent) => { if (!cadre.current?.contains(e.target as Node)) setOuvert(false) }
    document.addEventListener('pointerdown', dehors)
    return () => document.removeEventListener('pointerdown', dehors)
  }, [ouvert, mobile])

  function clavier(e: KeyboardEvent) {
    if (!ouvert) return
    if (e.key === 'Escape' && !mobile) { e.stopPropagation(); setOuvert(false); bouton.current?.focus() }
    if (e.key === 'Tab' && !mobile) setOuvert(false)
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const lignes = [...cadre.current!.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    const i = lignes.indexOf(document.activeElement as HTMLElement)
    lignes[(i + (e.key === 'ArrowDown' ? 1 : -1) + lignes.length) % lignes.length].focus()
  }

  async function basculer() {
    const suivant = !signet
    setSignet(suivant)
    try {
      await marquer(p._id, suivant)
      annoncer(suivant ? 'Ajouté à vos signets' : 'Retiré de vos signets')
      onSignet?.(suivant)
    } catch {
      setSignet(!suivant)
      annoncer('Signet non enregistré')
    }
  }

  const choisir = (geste: () => void) => () => { setOuvert(false); bouton.current?.focus(); geste() }
  const lignes = <>
    {user && <Ligne icon="signet" plein={signet} onClick={choisir(basculer)}>{signet ? 'Retirer des signets' : 'Ajouter aux signets'}</Ligne>}
    <Ligne icon="lien" onClick={choisir(onCopier)}>Copier le lien</Ligne>
    <Ligne icon="lecture" to={`${chemin}?lecture=1`} onClick={() => setOuvert(false)}>Lecture confortable</Ligne>
    {peutGerer(user, p) && <>
      <hr className="mx-2 my-1.5 border-line" />
      <Ligne icon="crayon" to={`${chemin}/modifier`}>Modifier</Ligne>
      <Ligne icon="corbeille" danger onClick={choisir(() => setSuppression(true))}>Supprimer</Ligne>
    </>}
  </>
  return (
    <div ref={cadre} className="relative flex shrink-0 items-center max-md:-ml-2" onKeyDown={clavier}>
      {signet && user && <button type="button" className={`${ROND} text-accent`} aria-pressed="true" aria-label="Retirer des signets" title="Retirer des signets" onClick={basculer}><Icon name="signet" plein /></button>}
      <button ref={bouton} type="button" className={`${ROND} text-ink-2 aria-expanded:bg-surface-2`} aria-haspopup="menu" aria-expanded={ouvert} aria-label={`Options de « ${p.titre} »`} title="Options" onClick={() => setOuvert(!ouvert)}>
        <Icon name="trois-points" plein className="size-5" />
      </button>
      {ouvert && mobile && <Feuille titre="Options de la publication" titreMasque onClose={() => setOuvert(false)}><div role="menu" aria-label="Options de la publication">{lignes}</div></Feuille>}
      {ouvert && !mobile && (
        <div role="menu" aria-label="Options de la publication" className="menu absolute top-full right-0 z-30 mt-1 w-72 origin-top-right motion-safe:transition motion-safe:duration-150 motion-safe:starting:scale-95 motion-safe:starting:opacity-0">
          {lignes}
        </div>
      )}
      {suppression && <SupprimerProbleme probleme={p} onClose={() => setSuppression(false)} onDeleted={onSupprime} />}
    </div>
  )
}

const ROND = 'grid size-9 place-items-center rounded-full transition-colors hover:bg-surface-2 max-md:size-11'

function Ligne({ icon, plein, danger, to, onClick, children }: { icon: IconName; plein?: boolean; danger?: boolean; to?: string; onClick?: () => void; children: ReactNode }) {
  const classe = `menu-ligne ${danger ? 'text-danger' : ''}`
  const contenu = <><Icon name={icon} plein={plein} className={`size-5 ${danger ? '' : 'text-ink-2'}`} />{children}</>
  return to ? <Link role="menuitem" tabIndex={-1} to={to} className={classe} onClick={onClick}>{contenu}</Link>
    : <button role="menuitem" tabIndex={-1} type="button" className={classe} onClick={onClick}>{contenu}</button>
}
