/** Icônes au trait. Une icône seule porte toujours un aria-label sur son bouton. */
const PATHS = {
  accueil: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  salon: 'M4 5h11v8H8l-4 3zM18 9h2v11l-4-3h-6v-1',
  communautes: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.500 20c0-3.500 3-5.500 6.500-5.500s6.500 2 6.500 5.500M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.800c2.200.7 3.500 2.500 3.500 5.200',
  index: 'M4 9h16M4 15h16M10 4 8 20M16 4l-2 16',
  attente: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 8v4.500l3 2',
  signet: 'M6 4h12v16l-6-4.500L6 20z',
  liste: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  bouclier: 'M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z',
  dossier: 'M3 6h6l2 2h10v11H3z',
  plus: 'M12 5v14M5 12h14',
  recherche: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  commentaire: 'M4 5h16v11H10l-5 4v-4H4z',
  reponse: 'M9 6 4 11l5 5M4 11h9c4 0 7 2.500 7 7',
  utile: 'M7 11v9H4v-9zM7 11l4-7c1.500 0 2.500 1 2.500 2.500L13 10h5.500a1.500 1.500 0 0 1 1.500 1.800l-1.300 6.700a2 2 0 0 1-2 1.500H7',
  meme: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM8.500 16c1-1.500 2-2 3.500-2s2.500.5 3.500 2M9 9.500v.5M15 9.500v.5',
  merci: 'M12 20s-7.500-4.500-7.500-10A4 4 0 0 1 12 7.500 4 4 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10z',
  check: 'm5 12.500 4.500 4.500L19 7.500',
  fichier: 'M6 3h8l4 4v14H6zM14 3v4h4',
  image: 'M4 5h16v14H4zM4 16l4.500-4.500 4 4 2.500-2.500 5 5M15 9h.01',
  code: 'm8 8-4 4 4 4M16 8l4 4-4 4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  x: 'M6 6l12 12M18 6 6 18',
  soleil: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  lune: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z',
  ecran: 'M3 5h18v11H3zM9 20h6M12 16v4',
  profil: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20.500c.5-4 4-6 8-6s7.500 2 8 6',
  sortie: 'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9',
  envoyer: 'M4 12 20 4l-5 16-3.500-6.500z',
  lecture: 'M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, className = 'size-[18px]', plein = false }: { name: IconName; className?: string; plein?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill={plein ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.75}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
