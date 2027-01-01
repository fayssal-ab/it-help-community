import type { ReactNode } from 'react'
import { Illustration, type IllustrationName } from '../Pictos'

const GRIS = 'rounded bg-surface-2'

/** La forme des publications attendues, ou d'une grille de cartes. */
export function Chargement({ grille = false }: { grille?: boolean }) {
  return (
    <div role="status" className={grille ? 'grid gap-4 max-md:gap-2 sm:grid-cols-2' : 'space-y-4 max-md:space-y-2'}>
      <span className="sr-only">Chargement…</span>
      {['w-3/4', 'w-1/2', 'w-2/3', ...(grille ? ['w-3/5'] : [])].map((largeur) => (
        <div key={largeur} aria-hidden="true" className="carte overflow-hidden motion-safe:animate-pulse">
          {grille && <div className="h-20 bg-surface-2" />}
          <div className="p-4">
            <div className="flex items-center gap-3"><div className={`size-10 shrink-0 bg-surface-2 ${grille ? 'rounded-lg' : 'rounded-full'}`} /><div className="flex-1 space-y-2"><div className={`h-3 w-32 ${GRIS}`} /><div className={`h-2.5 w-20 ${GRIS}`} /></div></div>
            <div className="mt-4 space-y-2.5"><div className={`h-4 ${GRIS} ${largeur}`} /><div className={`h-3 ${GRIS}`} /></div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function Erreur({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="carte flex flex-wrap items-center gap-x-5 gap-y-3 p-4">
      <Illustration name="introuvable" className="h-20" />
      <div className="min-w-0 flex-1 basis-48">
        <p role="alert" className="font-medium break-words">{message}</p>
        <button type="button" className="btn mt-3" onClick={onRetry}>Réessayer</button>
      </div>
    </div>
  )
}

export function Vide({ titre, illustration, children }: { titre: string; illustration?: IllustrationName; children?: ReactNode }) {
  return (
    <div className="carte px-6 py-10 text-center">
      {illustration && <Illustration name={illustration} className="mx-auto mb-5 h-36" />}
      <p className="titre-carte">{titre}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-ink-2">{children}</div>}
    </div>
  )
}
