import type { ReactNode } from 'react'
import { Alert } from '../ui'

export function Chargement() {
  return <p role="status" className="py-16 text-center text-muted">Chargement…</p>
}

export function Erreur({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="space-y-3">
      <Alert>{message}</Alert>
      <button type="button" className="btn" onClick={onRetry}>Réessayer</button>
    </div>
  )
}

export function Vide({ titre, children }: { titre: string; children?: ReactNode }) {
  return (
    <div className="card border-dashed p-10 text-center">
      <p className="text-[17px] font-bold">{titre}</p>
      {children && <div className="mt-2 text-muted">{children}</div>}
    </div>
  )
}
