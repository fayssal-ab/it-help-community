import { useEffect, useRef } from 'react'
import { Icon } from '../Icon'
import { FORMATS_IMAGES, MAX } from './fichiers'
import ZoneDepot from './ZoneDepot'

interface Props { images: File[]; refus: string[]; onAjouter: (fichiers: File[]) => void; onRetirer: (index: number) => void }

export default function ChampImages({ images, refus, onAjouter, onRetirer }: Props) {
  return (
    <div role="group" aria-label="Images" className="space-y-2.5">
      <span className="label">Images ({images.length}/{MAX})</span>
      {images.length > 0 && <div className="grid grid-cols-3 gap-2">{images.map((image, i) => <Apercu key={`${image.name}-${image.lastModified}-${i}`} image={image} onRetirer={() => onRetirer(i)} />)}</div>}
      {images.length < MAX && <ZoneDepot titre={<><span className="max-md:hidden">Déposez une capture ou choisissez une image</span><span className="md:hidden">Ajouter une photo ou une capture</span></>} aide={<>JPG, PNG ou WEBP, 5 Mo maximum.<span className="max-md:hidden"> Ctrl + V fonctionne aussi dans le texte.</span></>} accept={FORMATS_IMAGES.join(',')} dessin={<Photos />} onFichiers={onAjouter} />}
      {refus.length > 0 && <ul role="alert" className="erreur">{refus.map((m, i) => <li key={i} className="break-words">{m}</li>)}</ul>}
    </div>
  )
}

function Apercu({ image, onRetirer }: { image: File; onRetirer: () => void }) {
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const url = URL.createObjectURL(image)
    if (ref.current) ref.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [image])
  return (
    <div className="relative aspect-[4/3]">
      <img ref={ref} alt={`Aperçu de ${image.name}`} className="size-full rounded-lg bg-surface-2 object-cover" />
      <button type="button" onClick={onRetirer} aria-label={`Retirer ${image.name}`} title="Retirer" className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-fond text-ink shadow-menu hover:bg-surface-2 max-md:size-11"><Icon name="x" className="size-4" /></button>
    </div>
  )
}

const Photos = () => (
  <svg viewBox="0 0 48 44" className="h-11 w-12">
    <rect x="13" y="3" width="31" height="25" rx="4" className="fill-p-violet" transform="rotate(8 28 15)" />
    <rect x="3" y="12" width="35" height="28" rx="4" className="fill-p-bleu stroke-fond" strokeWidth="2.500" />
    <circle cx="13" cy="21" r="3.500" className="fill-p-ambre" />
    <path d="m7 36 8-8 5 4 8-9 7 8v3a2.500 2.500 0 0 1-2.500 2.500H8z" className="fill-fond" />
  </svg>
)
