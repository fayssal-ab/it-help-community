import type { ReactNode } from 'react'
import { Alert } from '../ui'

/** Trois lignes à la place des publications attendues. */
export function Chargement() {
  return (
    <div role="status">
      <span className="sr-only">Chargement…</span>
      {['w-3/4', 'w-1/2', 'w-2/3'].map((largeur) => (
        <div key={largeur} aria-hidden="true" className="flex gap-3 border-b border-line px-4 py-4 motion-safe:animate-pulse">
          <div className="size-9 shrink-0 rounded-full bg-surface-2" />
          <div className="flex-1 space-y-2.5 pt-1"><div className="h-3 w-32 rounded bg-surface-2" /><div className={`h-4 rounded bg-surface-2 ${largeur}`} /><div className="h-3 rounded bg-surface-2" /></div>
        </div>
      ))}
    </div>
  )
}

export function Erreur({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="space-y-3 p-4">
      <Alert>{message}</Alert>
      <button type="button" className="btn" onClick={onRetry}>Réessayer</button>
    </div>
  )
}

export function Vide({ titre, children }: { titre: string; children?: ReactNode }) {
  return (
    <div className="px-4 py-10">
      <p className="titre-section">{titre}</p>
      {children && <div className="mt-1 max-w-xl text-ink-2">{children}</div>}
    </div>
  )
}
