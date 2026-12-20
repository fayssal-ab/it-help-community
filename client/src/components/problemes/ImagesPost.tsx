import { imageUrl } from '../../api/problemes'

export default function ImagesPost({ images }: { images: string[] }) {
  if (images.length === 0) return null
  return (
    <div className={`mt-4 grid gap-0.5 overflow-hidden border-y border-line bg-line ${images.length === 1 ? 'h-64 sm:h-96' : 'h-56 grid-cols-2 sm:h-80'} ${images.length > 2 ? 'grid-rows-2' : ''}`}>
      {images.map((image, i) => (
        <img key={image} src={imageUrl(image)} alt="" loading="lazy"
          className={`size-full min-h-0 object-cover transition duration-500 group-hover:brightness-105 ${images.length > 2 && i === 0 ? 'row-span-2' : ''}`} />
      ))}
    </div>
  )
}
