/**
 * Pictogrammes en couleurs. Une seule idée, le détrompeur : l'angle coupé en haut à droite qui empêche de brancher une carte
 * à l'envers. Toute forme le porte ; les câbles, les prises et le chevron du terminal relient le reste.
 */
import type { ReactNode } from 'react'
import { FOND, melange, pale, ton } from './dessins/outils'

export { Couverture, Embleme } from './dessins/Embleme'
export { GlypheTechno } from './dessins/GlypheTechno'
export { Illustration, type IllustrationName } from './dessins/Illustration'

export type PictoName = 'accueil' | 'salons' | 'communautes' | 'technologies' | 'sans-reponse' | 'signets' | 'publications' | 'administration' | 'categories' | 'notifications' | 'profil'

const creux = { fill: 'none', stroke: FOND, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const PICTOS: Record<PictoName, ReactNode> = {
  accueil: <>
    <path d="M6 13.500 16 6l10 7.500V26a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill={ton('bleu')} />
    <path d="M15 3.200a1.700 1.700 0 0 1 2 0l12.700 9.500-2.400 3.200L16 7.500 4.700 15.900l-2.400-3.200z" fill={ton('corail')} />
    <path d="m13.800 15.500 4.200 4-4.200 4" {...creux} />
  </>,
  salons: <>
    <path d="M15 12h11.500l3.500 3.500V23a1.500 1.500 0 0 1-1.500 1.500H28V29l-5.500-4.500H15z" fill={ton('ambre')} />
    <path d="M4 4h12.500L22 9.500v9.500a2 2 0 0 1-2 2h-8.500L6 25.500V21H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill={ton('corail')} />
    <path d="M7.300 13h.01M12 13h.01M16.700 13h.01" {...creux} strokeWidth="3" />
  </>,
  communautes: <>
    <circle cx="21.500" cy="9" r="4.300" fill={ton('menthe')} />
    <path d="M16 27V16h8l6 6v3.500a1.500 1.500 0 0 1-1.500 1.500z" fill={ton('menthe')} />
    <circle cx="11" cy="10.500" r="5" fill={ton('violet')} />
    <path d="M2 27v-3.500A6 6 0 0 1 8 17.500h6l6 6V27a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 2 27z" fill={ton('violet')} />
  </>,
  technologies: <>
    <path d="M10 2.500h3V7h-3zM17 2.500h3V7h-3zM10 25h3v4.500h-3zM19 25h3v4.500h-3zM2.500 10H7v3H2.500zM2.500 19H7v3H2.500zM25 14h4.500v3H25zM25 20h4.500v3H25z" fill={pale('nuit', 45)} />
    <path d="M8 6h12l6 6v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" fill={ton('nuit')} />
    <path d="M11 11h6.500l3.500 3.500V21H11z" fill={ton('ambre')} />
  </>,
  'sans-reponse': <>
    <path d="M8 6h16v5.500L18.500 16l5.500 4.500V26H8v-5.500l5.500-4.500L8 11.500z" fill={pale('violet', 34)} />
    <path d="M10.500 11h11L16 15.800zM15 15h2v6h-2zM8 26v-2.500l8-5 8 5V26z" fill={ton('violet')} />
    <path d="M7 3h15l4 4H7a2 2 0 0 1 0-4zM7 25h18a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4z" fill={ton('nuit')} />
  </>,
  signets: <>
    <path d="M13 3h10.500L28 7.500v18.700a.8.8 0 0 1-1.300.6L20 22z" fill={ton('ambre')} />
    <path d="M6 5h9.500L21 10.500v17.700a.8.8 0 0 1-1.300.6L12.500 24l-7.200 4.800a.8.8 0 0 1-1.300-.6V7a2 2 0 0 1 2-2z" fill={ton('corail')} />
    <path d="M9 12.500h7" {...creux} />
  </>,
  publications: <>
    <path d="M12 3h11l6 6v14.500a1.500 1.500 0 0 1-1.500 1.500H10V5a2 2 0 0 1 2-2z" fill={pale('bleu', 42)} />
    <path d="M5 7h12l5.500 5.500V27a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" fill={ton('bleu')} />
    <path d="M8 13.500h5M8 18.500h9.500M8 23.500h9.500" {...creux} />
  </>,
  administration: <>
    <path d="M16 2.500 4.500 7v8.500c0 6.500 4.500 11.500 11.500 14z" fill={ton('menthe')} />
    <path d="M16 2.500 27.500 7v8.500c0 6.500-4.500 11.500-11.500 14z" fill={melange('menthe', 'nuit', 68)} />
    <path d="m10.800 15.800 3.800 3.800 6.800-7" {...creux} strokeWidth="3" />
  </>,
  categories: <>
    <path d="M5 5h7l3.500 3.500H25l4 4V25H3V7a2 2 0 0 1 2-2z" fill={melange('ambre', 'corail', 55)} />
    <path d="M7 10.500h14l4 4V20H7z" fill={pale('bleu', 80)} />
    <path d="M3 15.500h26V26a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill={ton('ambre')} />
    <path d="M8 22.500h6" {...creux} />
  </>,
  notifications: <>
    <path d="M12 26.500h8a4 4 0 0 1-8 0z" fill={ton('nuit')} />
    <path d="M7 14a9 9 0 0 1 9-9h2.500L25 11.500V21H7z" fill={ton('ambre')} />
    <path d="M5.500 20.500h21a2 2 0 0 1 0 4h-21a2 2 0 0 1 0-4z" fill={ton('nuit')} />
    <circle cx="25" cy="7.500" r="4.500" fill={ton('corail')} />
  </>,
  profil: <>
    <path d="M7 5h14.500L27 10.500V27a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" fill={ton('violet')} />
    <path d="M12 2h8v5.500h-8z" fill={ton('ambre')} />
    <circle cx="16" cy="14.500" r="3.700" fill={FOND} />
    <path d="M9.500 25v-1a4.500 4.500 0 0 1 4.500-4.500h4l4.500 4.500v1z" fill={FOND} />
  </>,
}

export function Picto({ name, className = 'size-7' }: { name: PictoName; className?: string }) {
  return <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>{PICTOS[name]}</svg>
}
