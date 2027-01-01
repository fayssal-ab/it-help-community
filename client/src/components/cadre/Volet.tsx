import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Icon } from '../Icon'
import { Logo } from '../ui'

/** La navigation complète sur les écrans sans barre latérale. */
export default function Volet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const { user } = useAuth()
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog ref={ref} aria-label="Menu" onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === ref.current || (e.target as HTMLElement).closest('a')) onClose() }}
      className="m-0 h-dvh max-h-none w-80 max-w-[85vw] animate-[glisser_.2s_ease-out] overscroll-contain bg-page p-0 text-ink shadow-menu lg:hidden">
      <div className="min-h-full px-2 pt-[env(safe-area-inset-top)] pb-6">
        <div className="sticky top-0 z-10 mb-2 flex h-14 items-center justify-between bg-page pl-2">
          <Logo /><button type="button" className="geste size-10 justify-center" aria-label="Fermer le menu" onClick={onClose}><Icon name="x" className="size-5" /></button>
        </div>
        {children}
        {!user && <div className="mt-4 grid gap-2 border-t border-line-2 px-2 pt-4"><Link to="/connexion" className="btn btn-plein">Se connecter</Link><Link to="/inscription" className="btn">Créer un compte</Link></div>}
      </div>
    </dialog>
  )
}
