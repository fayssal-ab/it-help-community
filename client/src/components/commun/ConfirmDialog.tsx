import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { messageErreur } from '../../api/erreurs'
import { Icon } from '../Icon'
import { Alert } from '../ui'

interface Props {
  titre: string
  children: ReactNode
  action: string
  /** Une suppression par défaut ; `neutre` pour les autres confirmations. */
  neutre?: boolean
  onConfirm: () => Promise<void>
  onClose: () => void
}

export default function ConfirmDialog({ titre, children, action, neutre = false, onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titreId = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  async function confirmer() {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
    } catch (err) {
      setError(messageErreur(err))
      setBusy(false)
    }
  }

  return (
    <dialog ref={ref} aria-labelledby={titreId} onCancel={(e) => { e.preventDefault(); if (!busy) onClose() }}
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose() }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl max-md:mb-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none max-md:rounded-t-2xl max-md:pb-[env(safe-area-inset-bottom)] bg-fond text-ink shadow-menu transition-[opacity,scale] duration-150 backdrop:bg-black/50 md:motion-safe:starting:scale-95 motion-safe:starting:opacity-0">
      <div className="p-5">
        <div className="flex items-start gap-3.5">
          <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-lg rounded-tr-none [clip-path:polygon(0_0,72%_0,100%_28%,100%_100%,0_100%)] ${neutre ? 'bg-accent-fond text-accent' : 'bg-danger/12 text-danger'}`}><Icon name={neutre ? 'aide' : 'corbeille'} className="size-5" /></span>
          <h2 id={titreId} className="titre-carte min-w-0 flex-1 self-center">{titre}</h2>
        </div>
        <div className="mt-3 text-ink-2">{children}</div>
        {error && <div className="mt-4"><Alert>{error}</Alert></div>}
        <div className="mt-6 flex flex-wrap justify-end gap-2 max-md:flex-col-reverse">
          <button type="button" className="btn" onClick={onClose} disabled={busy}>Annuler</button>
          <button type="button" className={`btn ${neutre ? 'btn-plein' : 'btn-danger'}`} onClick={confirmer} disabled={busy}>
            {busy ? 'Un instant…' : action}
          </button>
        </div>
      </div>
    </dialog>
  )
}
