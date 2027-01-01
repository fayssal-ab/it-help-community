/**
 * Icônes au trait, grille de 24. Signature de la famille, le détrompeur : l'angle en haut à droite est coupé
 * sur les formes droites, ouvert sur les formes rondes. Une icône seule porte toujours un aria-label sur son bouton.
 */
import { useId } from 'react'

/** corps : contour fermé, rempli en version pleine. detail : trait intérieur, creusé en version pleine. autour : toujours au trait. */
interface Dessin { corps?: string; detail?: string; autour?: string; plein?: Omit<Dessin, 'plein'> }

const BULLE = 'M4 5h12.500L20 8.500V16h-9l-4.500 4v-4H4z'
const DISQUE = 'M13.480 3.630A8.500 8.500 0 1 0 20.370 10.520z'
const CERCLE = 'M15.590 4.300A8.500 8.500 0 1 0 19.700 8.410'

const DESSINS = {
  accueil: { corps: 'M4 10.600 12 4l8 6.600V20H4z', detail: 'm10.500 11.300 2.800 2.800-2.800 2.800' },
  salon: {
    corps: 'M3 4.500h9.500l3 3V15H8.500L5 18v-3H3z', autour: 'M18.500 10H21v8.500h-1.500V21l-3-2.500h-5', detail: 'M6.600 9.800h.01M9.250 9.800h.01M11.900 9.800h.01',
    plein: { corps: 'M3 4.500h9.500l3 3V15H8.500L5 18v-3H3zM18.900 10H21v8.500h-1.500V21l-3-2.500h-5v-.4h7.400z', detail: 'M6.600 9.800h.01M9.250 9.800h.01M11.900 9.800h.01' },
  },
  communautes: {
    corps: 'M9 4.750a3.250 3.250 0 1 0 0 6.500 3.250 3.250 0 0 0 0-6.500zM3 19.500V18a3.800 3.800 0 0 1 3.800-3.800H11l4 4v1.300z', autour: 'M15.800 5a3.250 3.250 0 0 1 0 6M17.500 14.200l3.500 3.500v1.800',
    plein: { corps: 'M9 4.750a3.250 3.250 0 1 0 0 6.500 3.250 3.250 0 0 0 0-6.500zM3 19.500V18a3.800 3.800 0 0 1 3.800-3.800H11l4 4v1.300zM15.800 5a3.250 3.250 0 0 1 0 6zM17 14.200h.500l3.500 3.500v1.800h-2.800v-2.600z' },
  },
  index: { corps: 'M7 7h7l3 3v7H7z', detail: 'M10.300 13.600h3', autour: 'M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3' },
  attente: { autour: `${CERCLE}M12 7.500V12l3 2`, plein: { corps: DISQUE, detail: 'M12 7.500V12l3 2' } },
  signet: { corps: 'M6 4h8.500L18 7.500V20l-6-4.500L6 20z' },
  liste: { autour: 'M9.500 6H20M9.500 12H20M9.500 18H16M4 4.300 5.700 6 4 7.700M4.800 12h.01M4.800 18h.01' },
  bouclier: { corps: 'M12 3 5 5.800V11c0 4.800 2.800 7.900 7 10 4.200-2.100 7-5.200 7-10V5.800z', detail: 'm9 11.700 2.200 2.200 3.800-3.900' },
  dossier: { corps: 'M3.500 19V5h6L12 7.500h5.500l3 3V19z', detail: 'M7 15.500h4' },
  plus: { autour: 'M12 5v14M5 12h14' },
  recherche: { autour: 'M13.960 4.660A7 7 0 1 0 17.340 8.040M20 20l-4-4' },
  commentaire: { corps: BULLE, plein: { corps: BULLE, detail: 'M8 9h4.500M8 12.300h8' } },
  reponse: { autour: 'M9 5.500l-5 5 5 5M4 10.500h9.500L20 17v2.500' },
  utile: { corps: 'M9 17.300v-2.600a6 6 0 1 1 6 0v2.600z', detail: 'm10.200 9.200 1.800 1.800 1.800-1.800', autour: 'M10 20.700h4' },
  meme: { corps: 'M4 4.500h12.500L20 8v8.500H4z', detail: 'M9 8.700v.6M15 8.700v.6M9.300 13.400c.7-.9 1.600-1.300 2.700-1.300s2 .4 2.700 1.300', autour: 'M9 20h6' },
  merci: { corps: 'M12 20l-7.400-7.400a4.600 4.600 0 0 1 6.500-6.500l.9.900.9-.9a4.600 4.600 0 0 1 6.500 6.500z', plein: { corps: 'M12 20l-7.400-7.400a4.600 4.600 0 0 1 6.500-6.500l.9.900.9-.9a4.600 4.600 0 0 1 6.500 6.500z', detail: 'M15.700 8.200c1 0 1.800.8 1.800 1.800' } },
  check: { autour: 'm5 12.500 4.500 4.500L19 7.500' },
  fichier: { corps: 'M6 3.500h8l4 4v13H6z', detail: 'M14 3.500v4h4' },
  image: { corps: 'M4 5h12.500L20 8.500V19H4z', detail: 'M4 16.500 8.500 12l7 7M13 16.500l2.300-2.300 4.700 4.600M14 9.300h.01' },
  code: { autour: 'm7.500 8-4 4 4 4M16.500 8l4 4-4 4M13.500 5.500l-3 13' },
  menu: { autour: 'M4 7h16M4 12h16M4 17h10' },
  x: { autour: 'M6 6l12 12M18 6 6 18' },
  soleil: { corps: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', autour: 'M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400' },
  lune: { corps: 'M19.500 14.700A8.300 8.300 0 0 1 9.300 4.500a8.300 8.300 0 1 0 10.200 10.200z', autour: 'M16.500 5v3.500M14.750 6.750h3.500' },
  ecran: { corps: 'M3.500 4.500H17L20.500 8v8.500h-17z', autour: 'M8.500 20h7M12 16.500V20' },
  profil: { corps: 'M12 4a3.800 3.800 0 1 0 0 7.600A3.800 3.800 0 0 0 12 4zM4.500 20v-1.300A4.200 4.200 0 0 1 8.700 14.500H15l4.500 4.500v1z' },
  sortie: { autour: 'M13.500 4H5v16h8.500M10 12h10.500M17 8.500l3.500 3.500-3.500 3.500' },
  envoyer: { corps: 'M20.500 3.500 3.500 10l6.500 3.500 3.500 7z', detail: 'M20.500 3.500 10 13.500' },
  lecture: { corps: 'M12 6.500C10 5 7 4.500 3.500 4.500v13c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V8L17 4.700c-2 .2-3.700.8-5 1.800z', detail: 'M12 6.500v13' },
  cloche: {
    corps: 'M6 17v-6a6 6 0 0 1 6-6h2l4 4v8z', autour: 'M4 17h16M12 3v2M10 20.700h4',
  },
  reglages: { corps: 'M15.500 5a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8.500 14a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', autour: 'M4 7.500h9M18 7.500h2M4 16.500h2M11 16.500h9' },
  chevron: { autour: 'm6 9 6 6 6-6' },
  'chevron-droit': { autour: 'm9 6 6 6-6 6' },
  partager: { autour: 'M15 5.500l5 5-5 5M20 10.500h-9.500L4 17v2.500' },
  'trois-points': { corps: 'M5.500 11.500a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1zM12 11.500a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1zM18.500 11.500a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z' },
  crayon: { corps: 'M4 20l1-4.500L15.500 5 19 8.500 8.500 19z', detail: 'm13 7.500 3.500 3.500' },
  corbeille: { corps: 'M6.500 7l1 13h9l1-13z', detail: 'M10.500 11v5M13.500 11v5', autour: 'M4.500 7h15M9 7V4h6v3' },
  camera: { corps: 'M3.500 19V8H8l1.800-3h4.400L16 8h1.500l3 3v8z', detail: 'M12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' },
  calendrier: { corps: 'M4 5.500h12.500L20 9v11H4z', detail: 'M4 11h16M8 15.500h3', autour: 'M8 3.500v2M13.500 3.500v2' },
  oeil: { corps: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z', detail: 'M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z' },
  trophee: { corps: 'M8 4h8v6a4 4 0 0 1-8 0z', autour: 'M12 14v5.500M8.500 20h7M8 6H4c0 3 1.500 5 4 5M16 6h4c0 3-1.500 5-4 5' },
  aide: { autour: `${CERCLE}M9.700 9.700a2.400 2.400 0 1 1 3.500 2.200c-.8.4-1.200.9-1.200 1.700M12 16.500h.01`, plein: { corps: DISQUE, detail: 'M9.700 9.700a2.400 2.400 0 1 1 3.500 2.200c-.8.4-1.200.9-1.200 1.700M12 16.500h.01' } },
  clavier: { corps: 'M3 6h15l3 3v9H3z', detail: 'M7 10h.01M11 10h.01M15 10h.01M8 14h8' },
  filtre: { autour: 'M4 6.500h16M7 12h10M10 17.500h4' },
  urgent: { corps: 'M12 4.500 20.500 19.500h-17z', detail: 'M12 10v4M12 16.800h.01' },
  question: { corps: BULLE, detail: 'M10.400 8.700a1.700 1.700 0 1 1 2.500 1.500c-.6.300-.9.600-.9 1.200M12 13.500h.01' },
  discussion: { corps: BULLE, detail: 'M8 9h4.500M8 12.300h8' },
  article: { corps: 'M5 4h10.500L19 7.500V20H5z', detail: 'M8.500 8.700h4M8.500 12.300h7M8.500 15.900h7' },
  projet: { corps: 'M12 3.500l7.500 4v9l-7.500 4-7.500-4v-9z', detail: 'M4.500 7.500l7.500 4 7.500-4M12 11.500v9' },
  terminal: { corps: 'M3 5h14.500L21 8.500V19H3z', detail: 'm7 9.500 2.700 2.500L7 14.500M12.500 15h4' },
  lien: { autour: 'M10 14l4-4M8 11l-2 2a3.500 3.500 0 0 0 5 5l2-2M16 13l2-2a3.500 3.500 0 0 0-5-5l-2 2' },
} satisfies Record<string, Dessin>

export type IconName = keyof typeof DESSINS

export function Icon({ name, className = 'size-[18px]', plein = false }: { name: IconName; className?: string; plein?: boolean }) {
  const masque = `creux${useId().replace(/\W/g, '')}`
  const base: Dessin = DESSINS[name]
  const { corps, detail, autour } = (plein && base.plein) || base
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.75}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {plein && corps ? (
        <>
          {detail && <mask id={masque} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><path d="M0 0h24v24H0z" fill="#fff" stroke="none" /><path d={detail} stroke="#000" /></mask>}
          <path d={corps} fill="currentColor" mask={detail && `url(#${masque})`} />
          {autour && <path d={autour} />}
        </>
      ) : [corps, detail, autour].map((d) => d && <path key={d} d={d} />)}
    </svg>
  )
}
