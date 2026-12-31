import { imageUrl } from '../../api/problemes'

export default function Galerie({ images }: { images: string[] }) {
  if (images.length === 0) return null
  return (
    <div className={`grid gap-2 ${images.length > 1 ? 'sm:grid-cols-2' : ''}`}>
      {images.map((image, i) => (
        <a key={image} href={imageUrl(image)} target="_blank" rel="noreferrer" title="Ouvrir l'image en taille réelle" className="block overflow-hidden rounded-md border border-line bg-surface">
          <img src={imageUrl(image)} alt={`Image ${i + 1} sur ${images.length}`} className="max-h-[440px] w-full object-contain" />
        </a>
      ))}
    </div>
  )
}
