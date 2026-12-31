import { useEffect, useRef, useState, type ChangeEvent } from 'react'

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
    <div className="champ">
      <span className="label">Images ({images.length}/{MAX_IMAGES})</span>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image, i) => (
          <Apercu key={i} image={image} onRemove={() => { onChange(images.filter((_, j) => j !== i)); setErreurs([]) }} />
        ))}
        {images.length < MAX_IMAGES && (
          <label className="relative grid h-28 cursor-pointer place-items-center rounded-md border border-dashed border-line-2 px-3 text-center text-sm text-ink-2 focus-within:outline-2 focus-within:outline-accent hover:bg-surface-2">
            Ajouter des images
            <input type="file" multiple accept={FORMATS.join(',')} className="sr-only" onChange={choisir} />
          </label>
        )}
      </div>
      {erreurs.length > 0
        ? <ul role="alert" className="erreur">{erreurs.map((m, i) => <li key={i} className="break-words">{m}</li>)}</ul>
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
    <div className="relative h-28">
      <img ref={ref} alt={`Aperçu de ${image.name}`} className="size-full rounded-md border border-line object-cover" />
      <button type="button" onClick={onRemove} aria-label={`Retirer ${image.name}`} className="absolute right-1.5 bottom-1.5 rounded bg-black/75 px-2 py-0.5 text-[13px] text-white hover:bg-black">
        Retirer
      </button>
    </div>
  )
}
