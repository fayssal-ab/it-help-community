import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { messageErreur } from '../../api/erreurs'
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
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-line-2 bg-fond p-5 text-ink shadow-xl backdrop:bg-black/50">
      <h2 id={titreId} className="titre-section">{titre}</h2>
      <div className="mt-3 text-ink-2">{children}</div>
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn" onClick={onClose} disabled={busy}>Annuler</button>
        <button type="button" className={`btn ${neutre ? 'btn-plein' : 'btn-danger'}`} onClick={confirmer} disabled={busy}>
          {busy ? 'Un instant…' : action}
        </button>
      </div>
    </dialog>
  )
}
