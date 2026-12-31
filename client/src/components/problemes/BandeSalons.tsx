/** Les salons d'aide ouverts, à portée de main en haut du fil. Rien ne s'affiche quand il n'y en a pas. */
import { Link } from 'react-router-dom'
import { CHEMIN_SALONS } from '../../api/salons'
import { useApi } from '../../hooks/useApi'
import type { Salon } from '../../types'
import { compter, ilYA } from '../../utils/format'
import { Visages } from '../Contexte'
import { Icon } from '../Icon'

const COUVERTURES = ['bg-p-bleu', 'bg-p-corail', 'bg-p-violet', 'bg-p-menthe', 'bg-p-ambre']
const teinte = (nom: string) => COUVERTURES[[...nom].reduce((n, c) => n + c.charCodeAt(0), 0) % COUVERTURES.length]

export default function BandeSalons() {
  const salons = useApi<{ salons: Salon[] }>(CHEMIN_SALONS, 60_000).data?.salons ?? []
  if (!salons.length) return null
  return (
    <section aria-labelledby="titre-bande-salons" className="max-md:py-1">
      <div className="mb-2 flex items-baseline justify-between px-4 md:px-1">
        <h2 id="titre-bande-salons" className="titre-section">Salons d'aide en direct</h2>
        <Link to="/salons" className="lien cible text-meta font-medium">Tous les salons</Link>
      </div>
      <ul className="-my-1 flex snap-x gap-3 overflow-x-auto px-0.5 py-1 [scrollbar-width:thin] max-md:snap-mandatory max-md:scroll-px-4 max-md:gap-2.5 max-md:px-4 max-md:[scrollbar-width:none]">
        {salons.map((s) => <Carte key={s._id} salon={s} />)}
      </ul>
    </section>
  )
}

function Carte({ salon: s }: { salon: Salon }) {
  const presents = s.participants.filter((p) => p.present).length
  const technologie = s.probleme.tags[0]
  return (
    <li className="min-w-60 flex-1 snap-start max-md:min-w-[78%] max-md:only:min-w-full">
      <Link to={`/salons/${s._id}`} className="carte group flex h-full rounded-xl flex-col overflow-hidden motion-safe:transition-shadow motion-safe:duration-150 hover:shadow-menu">
        <span className={`relative flex h-14 items-start justify-between overflow-hidden px-3 pt-2.5 ${teinte(technologie ?? s.probleme.titre)}`}>
          <Bulles />
          {technologie && <span className="relative max-w-36 truncate rounded-md bg-fond px-2 py-0.5 font-mono text-code font-medium">{technologie}</span>}
          {presents > 0 && <span className="relative ml-auto inline-flex items-center gap-1.5 rounded-full bg-fond px-2 py-0.5 text-note font-medium"><span className="relative size-2 rounded-full bg-ok"><span className="absolute inset-0 rounded-full bg-ok motion-safe:animate-ping" /></span>{compter(presents, 'présent')}</span>}
        </span>
        <span className="relative -mt-2.5 px-3"><Visages membres={s.participants.map((p) => p.user)} taille="sm" /></span>
        <span className="flex flex-1 flex-col px-3 pt-1.5 pb-3">
          <span className="line-clamp-2 text-sm leading-5 font-medium break-words group-hover:underline">{s.probleme.titre}</span>
          <span className="meta mt-auto flex items-center gap-1 pt-1.5">{compter(s.participants.length, 'participant')}, actif {ilYA(s.updatedAt)}<Icon name="chevron-droit" className="ml-auto size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" /></span>
        </span>
      </Link>
    </li>
  )
}

/** Deux bulles qui se répondent, coupées par le bord de la couverture. */
const Bulles = () => (
  <svg viewBox="0 0 120 56" aria-hidden="true" className="absolute right-0 bottom-0 h-14 text-white/25">
    <path d="M22 26h42a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8H36l-12 10V56h-2a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8z" fill="currentColor" />
    <path d="M84 8h40v30h-14l-10 9v-9H84a7 7 0 0 1-7-7V15a7 7 0 0 1 7-7z" fill="currentColor" />
  </svg>
)
