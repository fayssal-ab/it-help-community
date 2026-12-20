import { useState } from 'react'
import { imageUrl } from '../../api/problemes'

export default function Galerie({ images }: { images: string[] }) {
  const [active, setActive] = useState(0)
  if (images.length === 0) return null
  const url = imageUrl(images[active])
  return (
    <div>
      <a href={url} target="_blank" rel="noreferrer" title="Ouvrir l'image en taille réelle" className="block overflow-hidden rounded-xl border border-line bg-paper">
        <img src={url} alt={`Image ${active + 1} sur ${images.length}`} className="max-h-[440px] w-full object-contain" />
      </a>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2">
          {images.map((image, i) => (
            <button key={image} type="button" aria-label={`Afficher l'image ${i + 1}`} aria-pressed={i === active} onClick={() => setActive(i)}
              className={`overflow-hidden rounded-[10px] border transition ${i === active ? 'border-ink ring-4 ring-lime/45' : 'border-line hover:border-muted-2'}`}>
              <img src={imageUrl(image)} alt="" className="h-16 w-20 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
