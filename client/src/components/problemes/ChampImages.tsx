import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Icon } from '../Icon'

const MAX_IMAGES = 3
const MAX_OCTETS = 5 * 1024 * 1024
const FORMATS = ['image/jpeg', 'image/png', 'image/webp']

export default function ChampImages({ images, onChange }: { images: File[]; onChange: (images: File[]) => void }) {
  const [erreurs, setErreurs] = useState<string[]>([])

  function choisir(e: ChangeEvent<HTMLInputElement>) {
    const refus: string[] = []
    const valides = [...(e.target.files ?? [])].filter((f) => {
      if (!FORMATS.includes(f.type)) refus.push(`${f.name} : format invalide, utilisez JPG, PNG ou WEBP.`)
      else if (f.size > MAX_OCTETS) refus.push(`${f.name} : l'image dépasse 5 Mo.`)
      else return true
      return false
    })
    const total = [...images, ...valides]
    if (total.length > MAX_IMAGES) refus.push(`${MAX_IMAGES} images maximum : seules les premières ont été gardées.`)
    onChange(total.slice(0, MAX_IMAGES))
    setErreurs(refus)
    e.target.value = '' // permet de choisir à nouveau le même fichier
  }

  return (
    <div>
      <span className="label">Images ({images.length}/{MAX_IMAGES})</span>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image, i) => (
          <Apercu key={i} image={image} onRemove={() => { onChange(images.filter((_, j) => j !== i)); setErreurs([]) }} />
        ))}
        {images.length < MAX_IMAGES && (
          <label className="relative grid h-32 cursor-pointer place-items-center content-center gap-1.5 rounded-xl border border-dashed border-muted-2 bg-paper text-center text-xs text-muted transition focus-within:border-ink focus-within:ring-4 focus-within:ring-lime/45 hover:border-ink">
            <Icon name="image" />Ajouter des images
            <input type="file" multiple accept={FORMATS.join(',')} className="sr-only" onChange={choisir} />
          </label>
        )}
      </div>
      {erreurs.length > 0
        ? <ul role="alert" className="mt-1.5 text-xs font-medium text-[#C2361A]">{erreurs.map((m, i) => <li key={i} className="break-words">{m}</li>)}</ul>
        : <p className="hint">JPG, PNG ou WEBP, 5 Mo maximum par image.</p>}
    </div>
  )
}

function Apercu({ image, onRemove }: { image: File; onRemove: () => void }) {
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const url = URL.createObjectURL(image)
    if (ref.current) ref.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [image])
  return (
    <div className="relative h-32">
      <img ref={ref} alt={`Aperçu de ${image.name}`} className="size-full rounded-xl border border-line object-cover" />
      <button type="button" onClick={onRemove} aria-label={`Retirer ${image.name}`} className="absolute top-1.5 right-1.5 rounded-lg bg-ink/80 p-1.5 text-white hover:bg-ink">
        <Icon name="x" className="size-3.5" />
      </button>
    </div>
  )
}
