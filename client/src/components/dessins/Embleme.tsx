/** Emblème d'une communauté et bandeau de couverture : une couleur par nom, la même aux deux endroits. */
import type { ReactNode } from 'react'
import { normaliser } from '../../utils/format'
import { ENCRE, FOND, PAPIER, TUILE, hasard, melange, pale, ton, type Ton } from './outils'

const trait = (epaisseur: number, couleur: string) => ({ fill: 'none', stroke: couleur, strokeWidth: epaisseur, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const

const CONNUS: Record<string, { fond: Ton; dessin: ReactNode }> = {
  'bases de donnees': { fond: 'menthe', dessin: <>
    <path d="M10 12v16c0 2.500 4.500 4.500 10 4.500S30 30.500 30 28V12z" fill={FOND} />
    <path d="M10 17.500c0 2.500 4.500 4.500 10 4.500s10-2 10-4.500M10 23.500c0 2.500 4.500 4.500 10 4.500s10-2 10-4.500" {...trait(1.8, ton('menthe'))} />
    <ellipse cx="20" cy="12" rx="10" ry="4.500" fill={ton('ambre')} />
  </> },
  'developpement web': { fond: 'bleu', dessin: <>
    <path d="M9 9h16.500l6.500 6.500V29a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2z" fill={FOND} />
    <path d="m14.500 17-4 4 4 4M24.500 17l4 4-4 4" {...trait(2.6, ton('bleu'))} />
    <path d="m21.300 15.500-3.600 11" {...trait(2.6, ton('corail'))} />
  </> },
  linux: { fond: 'ambre', dessin: <>
    <path d="M11 33.500c0-2 3-3 5.500-2.500l1.500 4h-5c-1.300 0-2-.5-2-1.500zM29 33.500c0-2-3-3-5.500-2.500L22 35h5c1.300 0 2-.5 2-1.500z" fill={ton('corail')} />
    <path d="M20 5.500c-4.700 0-7.200 3.300-7.200 8 0 4-4.300 7.500-4.300 13 0 4.300 4.800 6.500 11.500 6.500s11.500-2.200 11.500-6.500c0-5.500-4.300-9-4.300-13 0-4.700-2.500-8-7.200-8z" className={ENCRE} />
    <path d="M20 19c-4.200 0-6.800 3.500-6.800 7.500 0 3 2.800 4.500 6.800 4.500s6.800-1.500 6.800-4.500c0-4-2.600-7.500-6.800-7.500z" className={PAPIER} />
    <circle cx="17.200" cy="12.500" r="1.900" className={PAPIER} /><circle cx="22.800" cy="12.500" r="1.900" className={PAPIER} />
    <path d="M16.500 15.500h7L20 19.500z" fill={ton('corail')} />
  </> },
  logiciels: { fond: 'corail', dessin: <>
    <path d="M10 8.500h8.500V19H8v-8.500a2 2 0 0 1 2-2zM8 21.500h10.500V32H10a2 2 0 0 1-2-2zM21 21.500h10.500V30a2 2 0 0 1-2 2H21z" fill={FOND} />
    <path d="M22.500 7h5l5 5v5.500h-10z" fill={ton('ambre')} />
  </> },
  materiel: { fond: 'menthe', dessin: <>
    <path d="M18 31h4v9h-4z" fill={FOND} />
    <path d="M14 7h12v11H14z" fill={ton('ambre')} />
    <path d="M16.500 10.500h2.500v3h-2.500zM21 10.500h2.500v3H21z" className={ENCRE} />
    <path d="M11 17h14.500l3.500 3.500V28a5 5 0 0 1-5 5h-8a5 5 0 0 1-5-5z" fill={FOND} />
    <path d="M20 29v-6.500m-2.500 2.500 2.500-2.500 2.500 2.500" {...trait(2, ton('menthe'))} />
  </> },
  reseau: { fond: 'violet', dessin: <>
    <path d="M9 31a1.500 1.500 0 0 1-1.500-1.500V15H14v-4.500h12V15h6.500v14.500A1.500 1.500 0 0 1 31 31z" fill={FOND} />
    <path d="M12.500 25v5M16.250 25v5M20 25v5M23.750 25v5M27.500 25v5" {...trait(2, ton('ambre'))} strokeLinecap="butt" />
    <path d="M13 19.500h14" {...trait(2.4, ton('violet'))} />
  </> },
  securite: { fond: 'nuit', dessin: <>
    <path d="M14 19v-4.500a6 6 0 0 1 12 0V19" {...trait(3.4, FOND)} />
    <path d="M11 17.500h14l5 5V31a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V19.500a2 2 0 0 1 2-2z" fill={ton('ambre')} />
    <path d="M19.500 21.500a2.500 2.500 0 0 1 1.300 4.600v3.400h-2.600v-3.400a2.500 2.500 0 0 1 1.300-4.600z" className={ENCRE} />
  </> },
  windows: { fond: 'bleu', dessin: <>
    <path d="M7 15h25v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill={FOND} />
    <path d="M9 8.500h16.500L32 15H7v-4.500a2 2 0 0 1 2-2z" fill={pale('bleu', 45)} />
    <circle cx="11" cy="11.800" r="1.200" fill={FOND} /><circle cx="15" cy="11.800" r="1.200" fill={FOND} />
    <path d="m18 18 15 6.500-6.200 2.300L24.500 33z" fill={ton('corail')} stroke={FOND} strokeWidth="1.500" strokeLinejoin="round" />
  </> },
}

const FONDS: Ton[] = ['bleu', 'corail', 'menthe', 'violet', 'ambre', 'nuit']
const SECONDS: Record<Ton, Ton> = { bleu: 'ambre', corail: 'ambre', menthe: 'ambre', violet: 'ambre', ambre: 'nuit', nuit: 'corail' }
const teinte = (nom: string) => CONNUS[normaliser(nom)]?.fond ?? FONDS[Math.floor(hasard(normaliser(nom))() * FONDS.length)]

/** Formes du motif, dans une case de 11. */
const FORMES = ['M0 0h11A11 11 0 0 1 0 11z', 'M0 0h6.500L11 4.500V11H0z', 'M0 0h11L0 11z', 'M5.500 0a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11z', 'M0 0h11v2.800H0zM0 4.100h11v2.800H0zM0 8.200h11V11H0z', 'M0 0h4.500L11 5.500 4.500 11H0l5-5.500z']

function Motif({ nom, fond }: { nom: string; fond: Ton }) {
  const suivant = hasard(normaliser(nom))
  suivant()
  const vedette = Math.floor(suivant() * 4)
  const depart = Math.floor(suivant() * FORMES.length)
  return [0, 1, 2, 3].map((i) => (
    <path key={i} d={FORMES[(depart + i * (1 + (depart % 2) * 4)) % FORMES.length]} fill={i === vedette ? ton(SECONDS[fond]) : FOND}
      transform={`translate(${8.500 + (i % 2) * 12} ${8.500 + Math.floor(i / 2) * 12}) rotate(${Math.floor(suivant() * 4) * 90} 5.500 5.500)`} />
  ))
}

/** `cerne` : un liseré de la couleur des cartes, pour le poser sur une couverture. */
export function Embleme({ nom, className = 'size-9', cerne = false }: { nom: string; className?: string; cerne?: boolean }) {
  const connu = CONNUS[normaliser(nom)]
  const fond = teinte(nom)
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={`shrink-0 overflow-visible ${className}`}>
      {cerne && <path d={TUILE} fill={FOND} stroke={FOND} strokeWidth="5" strokeLinejoin="round" />}
      <path d={TUILE} fill={ton(fond)} />
      {connu?.dessin ?? <Motif nom={nom} fond={fond} />}
    </svg>
  )
}

const CASE = 32
const COLONNES = 20
const LIGNES = 6

/** Des pistes de circuit imprimé qui tournent à 45°. Chaque piste est suivie d'un bout à l'autre pour garder sa couleur. */
export function Couverture({ graine, className = 'h-32 w-full' }: { graine: string; className?: string }) {
  const suivant = hasard(normaliser(graine))
  const fond = teinte(graine)
  suivant()
  const parent = new Map<string, string>()
  const racine = (cle: string): string => { const p = parent.get(cle); return p === undefined || p === cle ? cle : racine(p) }
  const troncons: { cle: string; d: string }[] = []
  const puces: { x: number; y: number; vedette: boolean }[] = []
  for (let l = 0; l < LIGNES; l++) {
    for (let c = 0; c < COLONNES; c++) {
      const [x, y, m, a] = [c * CASE, l * CASE, CASE / 2, 6]
      const [haut, bas, gauche, droite] = [`h${c},${l}`, `h${c},${l + 1}`, `v${c},${l}`, `v${c + 1},${l}`]
      const tirage = suivant()
      if (tirage > 0.955) { puces.push({ x, y, vedette: suivant() > 0.6 }); continue }
      const relier = (de: string, vers: string, d: string) => { parent.set(racine(de), racine(vers)); troncons.push({ cle: de, d }) }
      if (tirage < 0.46) {
        relier(haut, gauche, `M${x + m} ${y}v${a}l-${m - a} ${m - a}h-${a}`)
        relier(bas, droite, `M${x + m} ${y + CASE}v-${a}l${m - a}-${m - a}h${a}`)
      } else {
        relier(haut, droite, `M${x + m} ${y}v${a}l${m - a} ${m - a}h${a}`)
        relier(bas, gauche, `M${x + m} ${y + CASE}v-${a}l-${m - a}-${m - a}h-${a}`)
      }
    }
  }
  const pistes = new Map<string, string[]>()
  for (const t of troncons) { const r = racine(t.cle); pistes.set(r, [...(pistes.get(r) ?? []), t.d]) }
  const triees = [...pistes.values()].sort((p, q) => q.length - p.length)
  const second = ton(SECONDS[fond])
  const couleurs = [pale(fond, 55), second, pale(fond, 78), FOND]
  return (
    <svg viewBox={`0 0 ${COLONNES * CASE} ${LIGNES * CASE}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`block dark:brightness-[.8] ${className}`}>
      <path d={`M0 0h${COLONNES * CASE}v${LIGNES * CASE}H0z`} fill={ton(fond)} />
      <g fill="none" strokeWidth="8" strokeLinejoin="round">
        {triees.map((p, i) => <path key={p[0]} d={p.join('')} stroke={couleurs[i] ?? melange(fond, fond === 'nuit' ? 'bleu' : 'nuit', 90)} />)}
      </g>
      {puces.map(({ x, y, vedette }) => (
        <g key={`${x},${y}`}><path d={`M${x + 3} ${y + 3}h18l8 8v18h-26z`} fill={vedette ? second : FOND} /><circle cx={x + 16} cy={y + 17} r="4.500" fill={ton(fond)} /></g>
      ))}
    </svg>
  )
}
