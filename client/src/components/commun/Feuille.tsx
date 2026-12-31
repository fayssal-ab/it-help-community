/**
 * Feuille qui monte du bas de l'écran, pour les menus et les choix sur téléphone. Se ferme par glissement vers le bas,
 * en touchant le fond, par la poignée ou avec Échap ; le focus reste dedans puis revient au bouton d'origine.
 */
import { useId, useLayoutEffect, useRef, type ReactNode, type TouchEvent } from 'react'

const SEUIL = 90
const VITESSE = 0.5
const DUREE = 220

interface Props {
  titre: string
  /** Le titre est lu mais pas affiché, quand le contenu parle de lui-même. */
  titreMasque?: boolean
  onClose: () => void
  children: ReactNode
  /** Reste visible sous un contenu qui défile. */
  pied?: ReactNode
}

export default function Feuille({ titre, titreMasque = false, onClose, children, pied }: Props) {
  const id = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const corps = useRef<HTMLDivElement>(null)
  const geste = useRef<{ y: number; t: number; dy: number; tire: boolean } | null>(null)
  // Ouverte par un appui long, la feuille reçoit le clic du doigt qui se lève : seul un appui commencé sur le fond ferme
  const surFond = useRef(false)
  const sortie = useRef<ReturnType<typeof setTimeout>>(undefined)

  useLayoutEffect(() => {
    const dialog = ref.current
    const { overflow } = document.documentElement.style
    dialog?.showModal()
    dialog?.focus({ preventScroll: true })
    document.documentElement.style.overflow = 'hidden'
    return () => {
      clearTimeout(sortie.current)
      document.documentElement.style.overflow = overflow
      dialog?.close()
    }
  }, [])

  function fermer() {
    if (!ref.current || ref.current.dataset.sort !== undefined) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onClose()
    ref.current.style.translate = ''
    ref.current.style.transition = ''
    ref.current.dataset.sort = ''
    sortie.current = setTimeout(onClose, DUREE)
  }

  function debut(e: TouchEvent) {
    if (e.touches.length > 1) { geste.current = null; return }
    // Dans une liste déjà défilée, le doigt remonte la liste ; il ne tire pas la feuille
    const libre = !corps.current?.contains(e.target as Node) || corps.current.scrollTop <= 0
    geste.current = libre ? { y: e.touches[0].clientY, t: e.timeStamp, dy: 0, tire: false } : null
  }
  function suite(e: TouchEvent) {
    const g = geste.current
    if (!g || !ref.current) return
    g.dy = e.touches[0].clientY - g.y
    if (!g.tire && g.dy < -8) { geste.current = null; return }
    if (g.dy > 8) g.tire = true
    if (!g.tire) return
    ref.current.style.transition = 'none'
    ref.current.style.translate = `0 ${Math.max(0, g.dy)}px`
  }
  function fin(e: TouchEvent) {
    const g = geste.current
    geste.current = null
    if (!g?.tire || !ref.current) return
    if (g.dy > SEUIL || (g.dy > 24 && g.dy / (e.timeStamp - g.t) > VITESSE)) return fermer()
    ref.current.style.transition = ''
    ref.current.style.translate = ''
  }

  return (
    <dialog ref={ref} tabIndex={-1} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); fermer() }} onPointerDown={(e) => { surFond.current = e.target === ref.current }}
      onClick={(e) => { if (surFond.current && e.target === ref.current) fermer() }}
      onTouchStart={debut} onTouchMove={suite} onTouchEnd={fin} onTouchCancel={fin}
      className="feuille fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none overflow-visible bg-transparent p-0 text-left text-ink outline-none">
      <div className="flex max-h-[85dvh] flex-col rounded-t-2xl bg-fond pb-[env(safe-area-inset-bottom)] shadow-menu">
        <button type="button" aria-label="Fermer" className="group grid h-7 w-full shrink-0 touch-none place-items-center rounded-t-2xl focus-visible:-outline-offset-2" onClick={fermer}>
          <span className="h-1 w-10 rounded-full bg-line-2" />
        </button>
        <h2 id={id} className={titreMasque ? 'sr-only' : 'titre-section shrink-0 px-4 pb-2'}>{titre}</h2>
        <div ref={corps} className="min-h-0 flex-1 overflow-y-auto overscroll-none px-2 pb-3">{children}</div>
        {pied && <div className="flex shrink-0 gap-2 border-t border-line px-4 py-3">{pied}</div>}
      </div>
    </dialog>
  )
}
