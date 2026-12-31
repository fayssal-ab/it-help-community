/** Images d'une publication, en mosaïque selon leur nombre. Un clic ouvre la visionneuse. */
import { useEffect, useRef, useState } from 'react'
import { imageUrl } from '../../api/problemes'
import { useMobile } from '../../hooks/useMobile'
import { Icon } from '../Icon'
import Balayage from './Balayage'

export default function Galerie({ images }: { images: string[] }) {
  const [visible, setVisible] = useState<number | null>(null)
  if (images.length === 0) return null
  const seule = images.length === 1
  return (
    <>
      <div className={`grid gap-0.5 overflow-hidden bg-surface-2 ${seule ? '' : 'aspect-[3/2] grid-cols-2'} ${images.length > 2 ? 'grid-rows-2' : ''}`}>
        {images.map((image, i) => (
          <button key={image} type="button" aria-label={`Agrandir l'image ${i + 1} sur ${images.length}`} onClick={() => setVisible(i)}
            className={`relative block min-h-0 cursor-zoom-in overflow-hidden focus-visible:z-10 focus-visible:-outline-offset-2 ${images.length > 2 && i === 0 ? 'row-span-2' : ''}`}>
            <img src={imageUrl(image)} alt="" loading="lazy" className={`w-full object-cover object-left-top motion-safe:transition-[filter] motion-safe:duration-150 hover:brightness-95 ${seule ? 'max-h-[30rem]' : 'h-full'}`} />
          </button>
        ))}
      </div>
      {visible !== null && <Visionneuse images={images} depart={visible} onClose={() => setVisible(null)} />}
    </>
  )
}

const ROND = 'grid size-11 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 focus-visible:outline-white'

function Visionneuse({ images, depart, onClose }: { images: string[]; depart: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [i, setI] = useState(depart)
  const mobile = useMobile()
  const plusieurs = images.length > 1
  const aller = (pas: number) => setI((n) => (n + pas + images.length) % images.length)

  useEffect(() => {
    const dialog = ref.current
    const { overflow } = document.body.style
    dialog?.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow; dialog?.close() }
  }, [])

  return (
    <dialog ref={ref} aria-label={`Image ${i + 1} sur ${images.length}`} onCancel={(e) => { e.preventDefault(); onClose() }}
      onKeyDown={(e) => { if (plusieurs && e.key === 'ArrowLeft') aller(-1); if (plusieurs && e.key === 'ArrowRight') aller(1) }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-[#0b0d10] text-white">
      <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center gap-3 p-3">
          <button type="button" autoFocus className={ROND} aria-label="Fermer la visionneuse" onClick={onClose}><Icon name="x" className="size-5" /></button>
          {plusieurs && <span aria-live="polite" className="text-sm tabular-nums">{i + 1} sur {images.length}</span>}
          <a href={imageUrl(images[i])} target="_blank" rel="noreferrer" className="ml-auto rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/15 focus-visible:outline-white">Ouvrir l'original</a>
        </div>
        <div className="relative min-h-0 flex-1" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
          {mobile ? <Balayage images={images} actuelle={i} onChanger={setI} onClose={onClose} /> : <img key={i} src={imageUrl(images[i])} alt={`Image ${i + 1} sur ${images.length}`} className="pointer-events-none mx-auto size-full object-contain px-2 pb-4 motion-safe:transition-opacity motion-safe:duration-150 motion-safe:starting:opacity-0 sm:px-20" />}
          {plusieurs && !mobile && <>
            <button type="button" className={`${ROND} absolute top-1/2 left-3 -translate-y-1/2`} aria-label="Image précédente" onClick={() => aller(-1)}><Icon name="chevron-droit" className="size-5 rotate-180" /></button>
            <button type="button" className={`${ROND} absolute top-1/2 right-3 -translate-y-1/2`} aria-label="Image suivante" onClick={() => aller(1)}><Icon name="chevron-droit" className="size-5" /></button>
          </>}
        </div>
        {plusieurs && (
          <div className="flex justify-center gap-2 p-3">
            {images.map((image, n) => <button key={image} type="button" aria-label={`Image ${n + 1}`} aria-current={n === i} onClick={() => setI(n)} className="size-14 overflow-hidden rounded-md opacity-50 transition-opacity hover:opacity-100 focus-visible:outline-white aria-[current=true]:opacity-100 aria-[current=true]:ring-2 aria-[current=true]:ring-white"><img src={imageUrl(image)} alt="" className="size-full object-cover" /></button>)}
          </div>
        )}
      </div>
    </dialog>
  )
}
