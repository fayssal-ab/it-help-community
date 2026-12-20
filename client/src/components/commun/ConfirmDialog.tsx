import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { messageErreur } from '../../api/erreurs'
import { Alert } from '../ui'

interface Props {
  titre: string
  children: ReactNode
  action: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

export default function ConfirmDialog({ titre, children, action, onConfirm, onClose }: Props) {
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
      className="card m-auto w-[calc(100%-2rem)] max-w-md p-6 text-text backdrop:bg-ink/50">
      <h2 id={titreId} className="text-[17px] font-bold">{titre}</h2>
      <div className="mt-2 text-muted">{children}</div>
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn" onClick={onClose} disabled={busy}>Annuler</button>
        <button type="button" className="btn border-[#C2361A] bg-[#C2361A] text-white hover:bg-[#A8301A]" onClick={confirmer} disabled={busy}>
          {busy ? 'Suppression…' : action}
        </button>
      </div>
    </dialog>
  )
}
