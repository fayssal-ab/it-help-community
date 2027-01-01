/** Le bouton « Réagir », son sélecteur (survol, appui long, clavier) et le résumé des réactions reçues. */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { TypeReaction } from '../../types'
import { useMobile } from '../../hooks/useMobile'
import Feuille from '../commun/Feuille'
import { Icon } from '../Icon'
import { REACTIONS, type SuiviReactions } from './useReactions'

const OUVERTURE = 350
const FERMETURE = 250
const APPUI_LONG = 420

/** Une ampoule, une main levée, une fleur : le geste se lit sans la couleur. */
export function PictoReaction({ type, className = 'size-5' }: { type: TypeReaction; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      {type === 'UTILE' && <>
        <circle cx="16" cy="16" r="16" className="fill-p-bleu" />
        <path d="M16 6.500a7 7 0 0 0-4.200 12.600c.8.600 1.200 1.300 1.200 2.200h6c0-.9.4-1.600 1.200-2.200A7 7 0 0 0 16 6.500z" fill="#fff" />
        <path d="M13.500 23.300h5M14.500 25.700h3" stroke="#fff" strokeWidth="1.600" strokeLinecap="round" />
        <path d="M13.800 13.800 16 16l2.200-2.200M16 16v5" fill="none" strokeWidth="1.400" strokeLinecap="round" strokeLinejoin="round" className="stroke-p-bleu" />
      </>}
      {type === 'MEME_PROBLEME' && <>
        <circle cx="16" cy="16" r="16" className="fill-p-corail" />
        <path d="M11.300 17v-5.800M14.400 15.500V8.700M17.600 15.500V8M20.700 16.500v-6" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" />
        <path d="M10 15.500h12v3.300a6 6 0 0 1-6 6 6 6 0 0 1-4.900-2.500l-3.700-4.900a1.350 1.350 0 0 1 2.100-1.700l.5.600z" fill="#fff" />
      </>}
      {type === 'MERCI' && <>
        <circle cx="16" cy="16" r="16" className="fill-p-violet" />
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="16" cy="10.600" rx="3.700" ry="4.600" fill="#fff" transform={`rotate(${a} 16 16)`} />)}
        <circle cx="16" cy="16" r="2.900" className="fill-p-ambre" />
      </>}
    </svg>
  )
}

export function ResumeReactions({ suivi }: { suivi: SuiviReactions }) {
  if (!suivi.total) return null
  const recues = (Object.keys(REACTIONS) as TypeReaction[]).filter((t) => suivi.reactions[t]).sort((a, b) => suivi.reactions[b]! - suivi.reactions[a]!)
  const detail = recues.map((t) => `${REACTIONS[t].label} ${suivi.reactions[t]}`).join(', ')
  return (
    <span className="inline-flex items-center gap-1.5" title={detail}>
      <span className="flex -space-x-0.5">{recues.map((t) => <span key={t} className="rounded-full ring-2 ring-fond"><PictoReaction type={t} className="block size-[18px]" /></span>)}</span>
      <span aria-hidden="true">{suivi.total}</span>
      <span className="sr-only">Réactions : {detail}</span>
    </span>
  )
}

interface Props { suivi: SuiviReactions; types: TypeReaction[]; className: string }

export default function BoutonReagir({ suivi, types, className }: Props) {
  const [ouvert, setOuvert] = useState(false)
  const [dessous, setDessous] = useState(false)
  const cadre = useRef<HTMLDivElement>(null)
  const bouton = useRef<HTMLButtonElement>(null)
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined)
  const appuiLong = useRef(false)
  const retourFocus = useRef(false)
  const miennes = suivi.mesReactions
  const mobile = useMobile()

  useEffect(() => () => clearTimeout(minuteur.current), [])
  useEffect(() => {
    if (!ouvert) return
    const dehors = (e: globalThis.PointerEvent) => { if (!cadre.current?.contains(e.target as Node)) setOuvert(false) }
    document.addEventListener('pointerdown', dehors)
    return () => document.removeEventListener('pointerdown', dehors)
  }, [ouvert])

  function ouvrir() {
    // Sous la barre du haut, le sélecteur s'ouvre vers le bas
    setDessous((bouton.current?.getBoundingClientRect().top ?? 999) < 170)
    setOuvert(true)
  }
  function apres(delai: number, geste: () => void) {
    clearTimeout(minuteur.current)
    minuteur.current = setTimeout(geste, delai)
  }
  const choix = () => [...(cadre.current?.querySelectorAll<HTMLButtonElement>('[data-reaction]') ?? [])]

  function clavier(e: KeyboardEvent) {
    if (e.key === 'Escape' && ouvert) {
      e.stopPropagation()
      setOuvert(false)
      if (document.activeElement !== bouton.current) { retourFocus.current = true; bouton.current?.focus() }
      return
    }
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    if (!ouvert) { ouvrir(); requestAnimationFrame(() => choix()[0]?.focus()); return }
    const liste = choix()
    const i = liste.indexOf(document.activeElement as HTMLButtonElement)
    const pas = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
    liste[i < 0 ? 0 : (i + pas + liste.length) % liste.length]?.focus()
  }

  function appuyer(e: PointerEvent) {
    appuiLong.current = false
    if (e.pointerType !== 'mouse') apres(APPUI_LONG, () => { appuiLong.current = true; ouvrir() })
  }

  function cliquer() {
    if (appuiLong.current) { appuiLong.current = false; return }
    clearTimeout(minuteur.current)
    setOuvert(false)
    void suivi.basculer(...(miennes.length ? miennes : ['UTILE' as const]))
  }

  const noms = miennes.map((t) => REACTIONS[t].label).join(', ')
  return (
    <div ref={cadre} className="relative" onKeyDown={clavier}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') apres(OUVERTURE, ouvrir) }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') apres(FERMETURE, () => setOuvert(false)) }}
      onBlur={(e) => { if (!mobile && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOuvert(false) }}>
      <button ref={bouton} type="button" aria-haspopup="true" aria-expanded={ouvert} aria-pressed={miennes.length > 0}
        aria-label={miennes.length ? `Retirer ma réaction : ${noms}` : 'Réagir'}
        className={`${className} touch-manipulation select-none [-webkit-touch-callout:none] ${miennes.length ? REACTIONS[miennes[0]].couleur : ''}`}
        onFocus={(e) => { if (retourFocus.current) retourFocus.current = false; else if (!mobile && e.currentTarget.matches(':focus-visible')) ouvrir() }}
        onPointerDown={appuyer} onPointerUp={(e) => { if (e.pointerType !== 'mouse') clearTimeout(minuteur.current) }}
        onPointerCancel={() => clearTimeout(minuteur.current)} onContextMenu={(e) => { if (appuiLong.current) e.preventDefault() }} onClick={cliquer}>
        {miennes.length
          ? <span key={noms} className="flex -space-x-1 motion-safe:transition-transform motion-safe:duration-200 motion-safe:starting:scale-50">{miennes.map((t) => <PictoReaction key={t} type={t} />)}</span>
          : <Ampoule />}
        <span className="truncate">{miennes.length > 1 ? `${miennes.length} réactions` : noms || 'Réagir'}</span>
      </button>
      {ouvert && mobile && (
        <Feuille titre="Choisir une réaction" titreMasque onClose={() => setOuvert(false)}>
          <div className="grid auto-cols-fr grid-flow-col gap-2 pt-1">
            {types.map((type) => {
              const { label, aide } = REACTIONS[type]
              const active = miennes.includes(type)
              return (
                <button key={type} type="button" data-reaction={type} aria-pressed={active} aria-label={`${aide}, ${suivi.reactions[type] ?? 0}`} onClick={() => { setOuvert(false); void suivi.basculer(type) }}
                  className={`grid justify-items-center gap-2 rounded-xl px-2 py-4 text-sm font-medium transition-[background-color,scale] duration-150 active:scale-95 ${active ? 'bg-accent-fond text-accent' : 'text-ink-2 active:bg-surface-2'}`}>
                  <PictoReaction type={type} className="size-12" />
                  <span className="flex items-center gap-1">{active && <Icon name="check" className="size-4" />}{label}</span>
                </button>
              )
            })}
          </div>
        </Feuille>
      )}
      {ouvert && !mobile && (
        <div role="group" aria-label="Choisir une réaction"
          className={`absolute left-0 z-20 flex gap-1 rounded-2xl bg-fond p-1.5 shadow-menu motion-safe:transition motion-safe:duration-150 motion-safe:starting:scale-90 motion-safe:starting:opacity-0 ${dessous ? 'top-full mt-1 origin-top-left' : 'bottom-full mb-1 origin-bottom-left'}`}>
          {types.map((type) => {
            const { label, aide } = REACTIONS[type]
            const active = miennes.includes(type)
            return (
              <button key={type} type="button" data-reaction={type} aria-pressed={active} aria-label={`${label}, ${suivi.reactions[type] ?? 0}`} title={aide}
                className={`group grid min-w-[4.75rem] justify-items-center gap-1 rounded-xl px-2 pt-2 pb-1.5 text-note font-medium whitespace-nowrap transition-colors hover:bg-surface-2 ${active ? 'bg-accent-fond text-accent' : 'text-ink-2'}`}
                onClick={() => { clearTimeout(minuteur.current); setOuvert(false); void suivi.basculer(type) }}>
                <PictoReaction type={type} className="size-9 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110" />
                <span className="flex items-center gap-0.5">{active && <Icon name="check" className="size-3" />}{label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

const Ampoule = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3.500a6.500 6.500 0 0 0-3.900 11.700c.7.600 1.100 1.200 1.100 2h5.600c0-.8.4-1.400 1.100-2A6.500 6.500 0 0 0 12 3.500zM10 20.500h4" />
  </svg>
)
