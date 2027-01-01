/** Images côte à côte, suivies au doigt : de côté pour changer d'image, vers le bas pour fermer. */
import { useRef, type TouchEvent } from 'react'
import { imageUrl } from '../../api/problemes'

interface Props { images: string[]; actuelle: number; onChanger: (i: number) => void; onClose: () => void }

export default function Balayage({ images, actuelle, onChanger, onClose }: Props) {
  const bande = useRef<HTMLDivElement>(null)
  const geste = useRef<{ x: number; y: number; t: number; dx: number; dy: number; axe?: 'x' | 'y' } | null>(null)

  function placer(dx: number, dy: number) {
    if (!bande.current) return
    bande.current.style.transitionDuration = dx || dy ? '0ms' : ''
    bande.current.style.translate = `calc(${-actuelle * 100}% + ${dx}px) ${dy}px`
  }
  function debut(e: TouchEvent) {
    // Deux doigts, ou une image déjà agrandie : le geste appartient au zoom du navigateur
    const zoom = e.touches.length > 1 || (window.visualViewport?.scale ?? 1) > 1.05
    if (zoom) { geste.current = null; placer(0, 0); return }
    geste.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp, dx: 0, dy: 0 }
  }
  function suite(e: TouchEvent) {
    const g = geste.current
    if (!g) return
    g.dx = e.touches[0].clientX - g.x
    g.dy = e.touches[0].clientY - g.y
    if (!g.axe && Math.hypot(g.dx, g.dy) > 8) g.axe = Math.abs(g.dx) > Math.abs(g.dy) ? 'x' : 'y'
    const auBord = (g.dx > 0 && actuelle === 0) || (g.dx < 0 && actuelle === images.length - 1)
    if (g.axe === 'x') placer(auBord ? g.dx / 4 : g.dx, 0)
    if (g.axe === 'y') placer(0, Math.max(0, g.dy))
  }
  function fin(e: TouchEvent) {
    const g = geste.current
    geste.current = null
    if (!g?.axe) return
    const vif = (d: number) => Math.abs(d) > 24 && Math.abs(d) / (e.timeStamp - g.t) > 0.4
    if (g.axe === 'y' && (g.dy > 110 || (g.dy > 0 && vif(g.dy)))) return onClose()
    placer(0, 0)
    const vers = actuelle - Math.sign(g.dx)
    if (g.axe === 'x' && (Math.abs(g.dx) > 70 || vif(g.dx)) && images[vers]) onChanger(vers)
  }

  return (
    <div className="h-full overflow-hidden [touch-action:pinch-zoom]" onTouchStart={debut} onTouchMove={suite} onTouchEnd={fin} onTouchCancel={() => { geste.current = null; placer(0, 0) }}>
      <div ref={bande} className="flex h-full motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:ease-out" style={{ translate: `${-actuelle * 100}% 0px` }}>
        {images.map((image, i) => <div key={image} aria-hidden={i !== actuelle} className="h-full w-full shrink-0 px-1"><img src={imageUrl(image)} alt={`Image ${i + 1} sur ${images.length}`} className="size-full object-contain" /></div>)}
      </div>
    </div>
  )
}
