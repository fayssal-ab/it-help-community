/** Déposer des fichiers ou les choisir. Le champ natif reste atteignable au clavier. */
import { useState, type ReactNode } from 'react'

interface Props { titre: ReactNode; aide: ReactNode; accept: string; dessin: ReactNode; onFichiers: (fichiers: File[]) => void }

export default function ZoneDepot({ titre, aide, accept, dessin, onFichiers }: Props) {
  const [survol, setSurvol] = useState(false)
  return (
    <label className={`relative flex min-h-24 max-md:min-h-20 cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed px-4 py-3 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${survol ? 'border-accent-plein bg-accent-fond' : 'border-line-2 hover:border-muted hover:bg-surface'}`}
      onDragOver={(e) => { e.preventDefault(); setSurvol(true) }} onDragLeave={() => setSurvol(false)}
      onDrop={(e) => { e.preventDefault(); setSurvol(false); onFichiers([...e.dataTransfer.files]) }}>
      <span aria-hidden="true" className={`shrink-0 motion-safe:transition-transform motion-safe:duration-150 ${survol ? '-translate-y-1' : ''}`}>{dessin}</span>
      <span className="min-w-0"><span className="block text-sm font-medium">{survol ? 'Déposez ici' : titre}</span><span className="block text-meta text-ink-2">{aide}</span></span>
      {/* L'attribut value est vidé pour pouvoir choisir à nouveau le même fichier */}
      <input type="file" multiple accept={accept} className="sr-only" onChange={(e) => { onFichiers([...(e.target.files ?? [])]); e.target.value = '' }} />
    </label>
  )
}
