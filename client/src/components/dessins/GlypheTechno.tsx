/** Pastille d'une technologie : un dessin qui dit ce qu'elle fait, jamais son logo. Les autres portent leurs initiales. */
import { normaliser } from '../../utils/format'
import { TUILE, hasard, pale, type Ton } from './outils'

const D = {
  conteneurs: 'M3 12h5v5H3zM9.500 12h5v5h-5zM16 12h5v5h-5zM9.500 5.500h5v5h-5zM2.500 20h19',
  boucle: 'M19.500 9.500A8 8 0 0 0 5 8M4.500 14.500A8 8 0 0 0 19 16M5 3.500V8h4.500M19 20.500V16h-4.500',
  composants: 'M8.500 3.500h7v5h-7zM2.500 15.500h7v5h-7zM14.500 15.500h7v5h-7zM12 8.500V12M6 15.500V12h12v3.500',
  accolades: 'M9 4c-2.500 0-3 1-3 3v2.500c0 1.500-.8 2.500-2.500 2.500C5.200 12 6 13 6 14.500V17c0 2 .5 3 3 3M15 4c2.500 0 3 1 3 3v2.500c0 1.500.8 2.500 2.500 2.500-1.700 0-2.500 1-2.500 2.500V17c0 2-.5 3-3 3M12 12h.01',
  cylindre: 'M4.500 6c0-1.700 3.400-3 7.500-3s7.500 1.300 7.500 3-3.400 3-7.500 3-7.500-1.300-7.500-3zM4.500 6v12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3V6M4.500 12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3',
  invites: 'M3 7l5 5-5 5M9.500 7l5 5-5 5M16 7l5 5-5 5',
  terminal: 'M3 4.500h14.500L21 8v11.500H3zM7 9.500l3 2.700-3 2.700M12.500 15.500h4',
  boites: 'M3 3.500h14.500L21 7v13.500H3zM7 7.500h7.500l2.500 2.500v6.500H7zM10.500 12h3',
  branche: 'M7 8.500v7M7 3.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM7 15.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM17 5.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM17 10.500c0 3-3 4-10 5',
  cle: 'M8 11.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM11.200 12.800 19.500 4.500M16 8l3 3M19 5l1.500 1.500',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18',
  ondes: 'M3 9.500c5-4.700 13-4.700 18 0M6.300 13.200c3.300-3 8.100-3 11.400 0M9.500 16.700c1.500-1.300 3.500-1.300 5 0M12 20h.01',
  puce: 'M7 7h6.500L17 10.500V17H7zM10 3.500V7M14 3.500V7M10 17v3.500M14 17v3.500M3.500 10H7M3.500 14H7M17 11h3.500M17 14.500h3.500',
  barrette: 'M2.500 7h16l3 3v6h-19zM6 10v3M10 10v3M14 10v3M5 16v2.500M9 16v2.500M14 16v2.500M18 16v2.500',
  disque: 'M4 3.500h12.500L20 7v13.500H4zM4 14.500h16M8 17.500h.01M12 17.500h4',
  fenetre: 'M3 4.500h14.500L21 8v11.500H3zM3 9.500h18M10 13l6 2.500-2.500 1L12.500 19z',
  grille: 'M3 4h14.500L21 7.500V20H3zM3 9.500h18M3 14.800h18M9 4v16',
  fonction: 'M10.500 4.500C7 4 7.500 8 7 12s0 8-3.500 7.500M4.500 11H10M13 11l6.500 8.500M19.500 11 13 19.500',
  serveurs: 'M3.500 4h14L20.500 7v3.500h-17zM3.500 13.500h17V20h-17zM7 7.200h.01M7 16.700h.01M11 16.700h5',
  chaine: 'M5 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM19 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM7.500 12h9M10.500 8.500 14 12l-3.500 3.500',
  echange: 'M4 8.500h15M15.500 5 19 8.500 15.500 12M20 16H5M8.500 12.500 5 16l3.500 3.500',
  hamecon: 'M14 3v11.500a4.500 4.500 0 0 1-9 0V12l3.500 3M14 3a2 2 0 1 0 .01 0M17 14h4M19 12v4',
  enveloppe: 'M3 5h14.500L21 8.500V19H3zM3.500 8l8.500 6 6.500-4.500',
  asterisques: 'M6 9v6M3.400 10.500l5.200 3M8.600 10.500l-5.200 3M18 9v6M15.400 10.500l5.200 3M20.600 10.500l-5.200 3M12 9v6M9.700 10.700l4.600 2.600M14.300 10.700l-4.600 2.600',
  imprimante: 'M7 9V3.500h7L17 6.500V9M7 17H3.500V9h17v8H17M7 13.500h10v7H7z',
  mur: 'M3 5h18v14H3zM3 9.700h18M3 14.300h18M9 5v4.700M15 9.700v4.600M9 14.300V19',
  loupe: 'M3.500 5H12M3.500 10H8M3.500 15H7M14.500 8a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM18.200 16.700 21 19.500',
  colonnes: 'M4 9h4v11H4zM10 4h4v16h-4zM16 12h4v8h-4z',
  pouls: 'M2.500 12.500H7L9.500 5l5 14 2.500-6.500h4.500',
  noeuds: 'M9.500 3.500h5v5h-5zM3 15.500h5v5H3zM16 15.500h5v5h-5zM12 8.500v3.500M5.500 15.500 12 12l6.500 3.500',
  relecture: 'M3.500 4.500H17L20.500 8v8.500H11L7 20v-3.500H3.500zM8 10.500l2.500 2.500L15.500 8',
} as const

type Entree = [Ton, keyof typeof D] | [Ton, string, 'lettres']
const TECHNOS: Record<string, Entree> = {
  docker: ['bleu', 'conteneurs'], dockerfile: ['bleu', '[D]', 'lettres'], kubernetes: ['bleu', 'noeuds'], nodejs: ['menthe', 'boucle'], node: ['menthe', 'boucle'], react: ['bleu', 'composants'],
  mongodb: ['menthe', 'accolades'], mongoose: ['corail', 'accolades'], sql: ['ambre', 'cylindre'], mysql: ['ambre', 'cylindre'], postgresql: ['bleu', 'cylindre'], redis: ['corail', 'cylindre'],
  python: ['ambre', 'invites'], pandas: ['violet', 'colonnes'], linux: ['nuit', 'terminal'], bash: ['nuit', 'terminal'], ubuntu: ['corail', 'terminal'],
  javascript: ['ambre', 'JS', 'lettres'], typescript: ['bleu', 'TS', 'lettres'], java: ['corail', 'Jv', 'lettres'], php: ['violet', '<?', 'lettres'], html: ['corail', '</', 'lettres'], css: ['violet', 'boites'],
  git: ['corail', 'branche'], github: ['nuit', 'branche'], 'github-actions': ['violet', 'chaine'], 'ci-cd': ['menthe', 'chaine'], nginx: ['menthe', 'serveurs'], cors: ['corail', 'echange'], api: ['bleu', 'echange'],
  ssh: ['violet', 'cle'], permissions: ['corail', 'rwx', 'lettres'], 'mots-de-passe': ['violet', 'asterisques'], 'pare-feu': ['corail', 'mur'], phishing: ['corail', 'hamecon'], messagerie: ['bleu', 'enveloppe'],
  dns: ['bleu', 'globe'], wifi: ['menthe', 'ondes'], reseau: ['violet', 'noeuds'], snmp: ['menthe', 'pouls'], imprimante: ['nuit', 'imprimante'],
  bios: ['nuit', 'puce'], ram: ['menthe', 'barrette'], ssd: ['ambre', 'disque'], 'windows-11': ['bleu', 'fenetre'], 'windows-10': ['bleu', 'fenetre'], windows: ['bleu', 'fenetre'], 'windows-update': ['menthe', 'boucle'],
  excel: ['menthe', 'grille'], formules: ['violet', 'fonction'], index: ['ambre', 'loupe'], 'revue-de-code': ['corail', 'relecture'],
}
const TONS: Ton[] = ['bleu', 'corail', 'menthe', 'violet', 'ambre', 'nuit']

export function GlypheTechno({ nom, className = 'size-9' }: { nom: string; className?: string }) {
  const cle = normaliser(nom)
  const mots = cle.split(/[^a-z0-9+#]+/).filter(Boolean)
  const initiales = ((mots.length > 1 ? mots[0][0] + mots[1][0] : mots[0]?.slice(0, 2)) || '#').replace(/^./, (c) => c.toUpperCase())
  const [t, dessin, lettres] = (Object.hasOwn(TECHNOS, cle) ? TECHNOS[cle] : [TONS[Math.floor(hasard(cle)() * TONS.length)], initiales, 'lettres']) as Entree
  // Le trait tire vers l'encre du thème : lisible sur sa teinte pâle en clair comme en sombre
  const couleur = `color-mix(in srgb, var(--p-${t}) 72%, var(--ink))`
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d={TUILE} fill={pale(t, 17)} />
      {lettres
        ? <text x="20" y="21" textAnchor="middle" dominantBaseline="central" fill={couleur} className="font-mono font-bold" fontSize={dessin.length > 2 ? 13 : 17}>{dessin}</text>
        : <path d={D[dessin as keyof typeof D]} transform="translate(7.400 8) scale(1.050)" fill="none" stroke={couleur} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}
