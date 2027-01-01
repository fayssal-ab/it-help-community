/** Bouton et panneau ancré, ou feuille qui monte du bas sur téléphone : Échap, clic dehors et navigation ferment, les flèches parcourent, le focus revient au bouton. */
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useMobile } from '../../hooks/useMobile'
import Feuille from '../commun/Feuille'

interface Props {
  label: string
  bouton: ReactNode
  classeBouton?: string
  /** Place et largeur du panneau */
  classePanneau?: string
  classe?: string
  /** Les liens et les éléments `data-ferme` ferment le menu */
  children: ReactNode
}

export default function MenuDeroulant({ label, bouton, classeBouton = 'rond', classePanneau = 'top-full right-0 mt-3 w-80', classe = '', children }: Props) {
  const { key } = useLocation()
  const mobile = useMobile()
  // Le menu appartient à la page où il a été ouvert : naviguer le ferme
  const [ouvertSur, setOuvertSur] = useState<string | null>(null)
  const ouvert = ouvertSur === key
  const id = useId()
  const zone = useRef<HTMLDivElement>(null)
  const declencheur = useRef<HTMLButtonElement>(null)
  const panneau = useRef<HTMLDivElement>(null)

  const fermer = () => { setOuvertSur(null); declencheur.current?.focus() }

  useEffect(() => {
    if (!ouvert || mobile) return
    panneau.current?.querySelector<HTMLElement>('a[href], button')?.focus({ preventScroll: true })
    const dehors = (e: PointerEvent) => { if (!zone.current?.contains(e.target as Node)) setOuvertSur(null) }
    document.addEventListener('pointerdown', dehors)
    return () => document.removeEventListener('pointerdown', dehors)
  }, [ouvert, mobile])

  function auClavier(e: KeyboardEvent) {
    if (!ouvert) return
    if (e.key === 'Escape' && !mobile) { e.preventDefault(); e.stopPropagation(); return fermer() }
    const cibles = [...(panneau.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') ?? [])]
    const ici = cibles.indexOf(document.activeElement as HTMLElement)
    const vers = { ArrowDown: ici + 1, ArrowUp: ici < 0 ? -1 : ici - 1, Home: 0, End: -1 }[e.key]
    if (vers === undefined) return
    e.preventDefault()
    cibles.at(vers % cibles.length)?.focus()
  }

  const auClic = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('a, [data-ferme]')) fermer() }
  return (
    <div ref={zone} className={`relative ${classe}`} onKeyDown={auClavier}
      onBlur={(e) => { if (ouvert && !mobile && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOuvertSur(null) }}>
      <button ref={declencheur} type="button" className={classeBouton} aria-label={label} title={ouvert ? undefined : label} aria-expanded={ouvert} aria-controls={ouvert ? id : undefined}
        onClick={() => setOuvertSur(ouvert ? null : key)}>{bouton}</button>
      {ouvert && mobile && <Feuille titre={label} titreMasque onClose={fermer}><div ref={panneau} id={id} onClick={auClic}>{children}</div></Feuille>}
      {ouvert && !mobile && (
        <div ref={panneau} id={id} role="group" aria-label={label} className={`menu absolute z-50 max-h-[calc(100dvh-5rem)] max-w-[calc(100vw-1rem)] overflow-y-auto ${classePanneau}`}
          onClick={auClic}>
          {children}
        </div>
      )}
    </div>
  )
}
