/** Petites scènes des états vides, et la grande scène de la page de connexion. */
import type { ReactNode } from 'react'
import { ENCRE, FOND, PAPIER, biseau, melange, pale, ton, type Ton } from './outils'

export type IllustrationName = 'fil' | 'salon' | 'recherche' | 'signets' | 'notifications' | 'introuvable' | 'bienvenue' | 'reponses'

const trait = (epaisseur: number, couleur: string) => ({ fill: 'none', stroke: couleur, strokeWidth: epaisseur, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const
const Decor = ({ t, part = 13 }: { t: Ton; part?: number }) => <path d={biseau(20, 12, 200, 136, 34, 10)} fill={pale(t, part)} />
const Lignes = ({ d, epaisseur = 5 }: { d: string; epaisseur?: number }) => <path d={d} {...trait(epaisseur, pale('nuit', 20))} />
/** Tête ronde, épaules coupées à droite. */
const Tete = ({ x, y, r, t }: { x: number; y: number; r: number; t: Ton }) => (
  <g fill={ton(t)}><circle cx={x} cy={y - r * 0.8} r={r * 0.55} /><path d={`M${x - r} ${y + r * 0.95}v-${r * 0.25}a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.7}-${r * 0.7}h${r * 0.6}l${r * 0.7} ${r * 0.7}v${r * 0.25}z`} /></g>
)
const Curseur = ({ x, y, t }: { x: number; y: number; t: Ton }) => (
  <g transform={`translate(${x} ${y})`}><path d="m0 0 19 8-8 3-3 8z" fill={ton(t)} stroke={FOND} strokeWidth="2.500" strokeLinejoin="round" /><path d={biseau(14, 17, 34, 13, 5, 3)} fill={ton(t)} /><path d="M20 23.500h18" {...trait(3, FOND)} /></g>
)
/** Fiche mâle, dents vers la droite. */
const Fiche = ({ x, y, t }: { x: number; y: number; t: Ton }) => (
  <g transform={`translate(${x} ${y})`}><path d="M17-8.500h9v5h-9zM17 3.500h9v5h-9z" fill={melange('nuit', 'ambre', 45)} /><path d="M-6-10h16l8 7v13a3 3 0 0 1-3 3H-6a6 6 0 0 1-6-6V-4a6 6 0 0 1 6-6z" fill={ton(t)} /></g>
)

const SCENES: Record<Exclude<IllustrationName, 'bienvenue'>, ReactNode> = {
  fil: <>
    <Decor t="bleu" />
    <path d="M0 126h38l14-14V78l10-10h14" {...trait(6, ton('corail'))} />
    <path d={biseau(82, 92, 112, 44, 12)} fill={pale('bleu', 40)} />
    <path d={biseau(66, 28, 122, 76, 18)} fill={FOND} />
    <path d="M60 59h10v18H60z" fill={ton('nuit')} />
    <Tete x={92} y={51} r={11} t="violet" />
    <Lignes d="M112 47h34M112 57h22M84 76h84M84 88h56" />
    <path d={biseau(160, 104, 40, 24, 8, 4)} fill={ton('ambre')} /><path d="M172 116h14M179 109.500v13" {...trait(3.500, FOND)} />
  </>,
  salon: <>
    <Decor t="menthe" />
    <path d={biseau(70, 24, 100, 112, 20)} fill={FOND} />
    <Lignes d="M86 44h36M86 58h62M86 72h24" />
    <path d={biseau(84, 84, 72, 36, 9, 4)} className="fill-p-nuit dark:fill-surface-2" />
    <path d="m93 95 6 5.500-6 5.500M106 106.500h14" {...trait(3.500, ton('ambre'))} />
    <Curseur x={142} y={62} t="corail" /><Curseur x={48} y={92} t="violet" />
  </>,
  recherche: <>
    <Decor t="ambre" part={18} />
    {[[44, 32], [102, 32], [160, 32], [44, 86], [160, 86]].map(([x, y]) => <g key={`${x}${y}`}><path d={biseau(x, y, 46, 42, 11, 4)} fill={FOND} /><Lignes d={`M${x + 9} ${y + 20}h18M${x + 9} ${y + 30}h27`} epaisseur={4} /></g>)}
    <path d={biseau(102, 86, 46, 42, 11, 4)} fill={ton('ambre')} />
    <path d="m143 124 26 22" {...trait(12, ton('corail'))} />
    <circle cx="125" cy="107" r="30" fill={pale('ambre', 34)} stroke={ton('nuit')} strokeWidth="7" />
    <path d="m117 96 11 11-11 11" {...trait(7, ton('corail'))} />
  </>,
  signets: <>
    <Decor t="corail" />
    <path d={biseau(48, 46, 118, 86, 18)} fill={pale('corail', 45)} />
    <path d={biseau(62, 32, 118, 86, 18)} fill={FOND} />
    <Lignes d="M78 54h38M78 68h54M78 82h44M78 96h54" />
    <path d="M142 22h18l10 10v56a2 2 0 0 1-3.200 1.600L156 82l-10.800 7.600A2 2 0 0 1 142 88z" fill={ton('corail')} />
    <path d="M150 42h12" {...trait(4.500, FOND)} />
  </>,
  notifications: <>
    <Decor t="violet" />
    <path d="M120 0v26" {...trait(6, ton('nuit'))} />
    <path d="M106 124h28a14 14 0 0 1-28 0z" fill={ton('corail')} />
    <path d="M82 66a38 38 0 0 1 38-38h12l26 26v58H82z" fill={ton('ambre')} />
    <path d="M76 108h88a8 8 0 0 1 0 16H76a8 8 0 0 1 0-16z" fill={ton('nuit')} />
    <path d="M100 78c2 4 10 4 12 0M128 78c2 4 10 4 12 0" className="stroke-p-nuit dark:stroke-fond" fill="none" strokeWidth="4" strokeLinecap="round" />
    <path d="M172 60h10l-10 12h10M190 36h14l-14 16h14" {...trait(4, ton('violet'))} />
  </>,
  introuvable: <>
    <Decor t="nuit" part={9} />
    <path d="M108 104h24v18h-24z" fill={pale('nuit', 45)} /><path d="M92 120h56a5 5 0 0 1 0 10H92a5 5 0 0 1 0-10z" fill={ton('nuit')} />
    <path d={biseau(66, 26, 108, 82, 18, 7)} fill={ton('nuit')} /><path d={biseau(74, 34, 92, 66, 13, 4)} fill={pale('bleu', 26)} />
    <path d="M100 56v7M140 56v7M106 85c8-9 20-9 28 0" {...trait(6, ton('nuit'))} />
    <path d="M148 125h20l12 12h60" {...trait(6, ton('corail'))} />
    <path d="M0 136h26" {...trait(6, ton('corail'))} /><Fiche x={36} y={135} t="corail" />
    <path d="M70 116v-9M79 121l7-6M76 134h9" {...trait(4, ton('ambre'))} />
  </>,
  reponses: <>
    <Decor t="bleu" />
    <path d="M44 26h72l16 16v34a5 5 0 0 1-5 5H70L54 95V81H44a5 5 0 0 1-5-5V31a5 5 0 0 1 5-5z" fill={ton('corail')} />
    <path d="M77 47a9 9 0 1 1 13 8c-3 1.500-4.500 3-4.500 6M85.500 69.500h.01" {...trait(6, FOND)} />
    <path d="M113 66h72l16 16v34a5 5 0 0 1-5 5h-10v15l-17-15h-56a5 5 0 0 1-5-5V71a5 5 0 0 1 5-5z" fill={FOND} stroke={ton('bleu')} strokeWidth="4" strokeDasharray="9 8" strokeLinecap="round" />
    <path d="m126 84 10 9.500-10 9.500" {...trait(6, ton('bleu'))} /><path d="M147 82h9v23h-9z" fill={ton('ambre')} className="motion-safe:animate-pulse" />
  </>,
}

const Prise = ({ x, y, t }: { x: number; y: number; t?: Ton }) => <g><path d={biseau(x - 15, y - 14, 30, 28, 8, 4)} fill={t ? ton(t) : pale('nuit', 45)} /><circle cx={x} cy={y} r="6" className={t ? PAPIER : ENCRE} /></g>
const Ordinateur = ({ x, t }: { x: number; t: Ton }) => (
  <g><path d={biseau(x - 37, 462, 74, 48, 12, 5)} className={PAPIER} stroke={pale('nuit', 30)} strokeWidth="2" /><path d={`M${x - 6} 479l7 7-7 7`} {...trait(5, ton(t))} /><path d={`M${x - 46} 508h92v6a5 5 0 0 1-5 5h-82a5 5 0 0 1-5-5z`} fill={pale('nuit', 38)} /></g>
)
const Buste = ({ x, t }: { x: number; t: Ton }) => <path d={`M${x - 48} 512v-40a28 28 0 0 1 28-28h38l30 30v38z`} fill={ton(t)} />
const PEAU_1 = 'color-mix(in srgb, color-mix(in srgb, var(--p-ambre) 55%, var(--p-corail)) 48%, #f7e3d2)'
const PEAU_2 = 'color-mix(in srgb, color-mix(in srgb, var(--p-ambre) 50%, var(--p-corail)) 62%, #5b3420)'

/** Un standard : les questions se branchent en haut, quelqu'un décroche en bas. */
const BIENVENUE = <>
  <path d={biseau(0, 0, 480, 560, 72, 14)} fill={pale('bleu', 13)} />
  <path d="M52 40h176l26 26v72a8 8 0 0 1-8 8H112l-34 28v-28H52a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8z" fill={ton('corail')} />
  <path d="M75 80a16 16 0 1 1 23 14c-5 2.500-8 5-8 10M90 119h.01" {...trait(9, FOND)} />
  <path d="M130 78h64M130 96h92M130 114h48" {...trait(8, pale('corail', 45))} />
  <path d="M302 92h104l22 22v54a8 8 0 0 1-8 8H302a8 8 0 0 1-8-8v-68a8 8 0 0 1 8-8z" fill={ton('ambre')} />
  <path d="m316 118 16 15-16 15M346 149h30" fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" className="stroke-p-nuit dark:stroke-fond" />

  <path d={biseau(56, 232, 368, 104, 26, 10)} fill={ton('nuit')} />
  {[72, 132, 192, 252, 312, 372].flatMap((x) => [262, 306].map((y) => <Prise key={`${x},${y}`} x={x + 12} y={y} />))}
  <path d="M110 150v44l34 34v34" {...trait(8, ton('corail'))} /><path d="M372 180v18l-48 48v16" {...trait(8, ton('ambre'))} />
  <path d="M204 306v56l-44 44v106" {...trait(8, ton('menthe'))} /><path d="M264 306v206" {...trait(8, ton('violet'))} /><path d="M384 306v206" {...trait(8, ton('bleu'))} />
  <Prise x={144} y={262} t="corail" /><Prise x={324} y={262} t="ambre" /><Prise x={204} y={306} t="menthe" /><Prise x={264} y={306} t="violet" /><Prise x={384} y={306} t="bleu" />
  <g transform="translate(-9 0)"><path d="M294 350h48l14 14v26a6 6 0 0 1-6 6h-34l-16 14v-14h-6a6 6 0 0 1-6-6v-34a6 6 0 0 1 6-6z" fill={ton('menthe')} /><path d="m309 374 9 9 17-18" {...trait(7, FOND)} /></g>

  <Buste x={104} t="menthe" /><path d="M92 420h24v30a12 12 0 0 1-24 0z" fill={PEAU_1} /><circle cx="104" cy="408" r="27" fill={PEAU_1} />
  <path d="M76 408c-4-24 10-37 29-37 12 0 27 6 27 24v11c-8-3-13-9-14-15-10 7-26 7-34 5-4 3-5 8-8 12z" className={ENCRE} />
  <Buste x={240} t="corail" /><circle cx="240" cy="404" r="37" fill={ton('violet')} /><path d="M205 410c0 26 12 46 35 46s35-20 35-46z" fill={ton('violet')} /><ellipse cx="240" cy="409" rx="23" ry="26" fill={PEAU_1} />
  <Buste x={376} t="bleu" /><path d="M364 420h24v30a12 12 0 0 1-24 0z" fill={PEAU_2} /><circle cx="376" cy="408" r="27" fill={PEAU_2} />
  <path d="M349 402c-3-20 8-32 27-32s31 12 27 32c-4-2-6-6-7-11h-40c-1 5-3 9-7 11z" className={ENCRE} />
  {[104, 240, 376].map((x) => <g key={x} className={ENCRE}><circle cx={x - 9} cy="411" r="2.800" /><circle cx={x + 9} cy="411" r="2.800" /><path d={`M${x - 7} 421c4 4 10 4 14 0`} fill="none" className="stroke-p-nuit dark:stroke-fond" strokeWidth="3" strokeLinecap="round" /></g>)}
  <Ordinateur x={104} t="menthe" /><Ordinateur x={240} t="corail" /><Ordinateur x={376} t="bleu" />
  <path d="M28 517h424a6 6 0 0 1 0 12H28a6 6 0 0 1 0-12z" fill={ton('nuit')} />
</>

export function Illustration({ name, className = 'h-32' }: { name: IllustrationName; className?: string }) {
  return <svg viewBox={name === 'bienvenue' ? '0 0 480 560' : '0 0 240 160'} aria-hidden="true" className={`block max-w-full ${className}`}>{name === 'bienvenue' ? BIENVENUE : SCENES[name]}</svg>
}
