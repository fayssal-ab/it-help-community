import { useEffect, useState } from 'react'
import { Icon } from '../Icon'

export default function RevenirEnHaut() {
  const [loin, setLoin] = useState(false)
  useEffect(() => {
    const mesurer = () => setLoin(window.scrollY > 1200)
    window.addEventListener('scroll', mesurer, { passive: true })
    return () => window.removeEventListener('scroll', mesurer)
  }, [])
  if (!loin) return null
  return (
    <button type="button" aria-label="Revenir en haut" title="Revenir en haut" className="menu fixed right-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 grid size-11 place-items-center !rounded-full !p-0 text-ink-2 hover:text-accent md:right-5 md:bottom-5"
      onClick={() => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>
      <Icon name="chevron" className="size-6 rotate-180" />
    </button>
  )
}
