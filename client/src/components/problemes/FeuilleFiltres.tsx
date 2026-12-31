/** Les filtres du fil sur téléphone : un bouton, puis une feuille. Chaque choix s'applique aussitôt. */
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { STATUTS, TYPES } from '../../utils/problemes'
import Feuille from '../commun/Feuille'
import { Icon } from '../Icon'

interface Props { nature: string; statut: string; onNature: (v: string) => void; onStatut: (v: string) => void; onEffacer: () => void; reglable: boolean }

export default function FeuilleFiltres({ nature, statut, onNature, onStatut, onEffacer, reglable }: Props) {
  const [ouvert, setOuvert] = useState(false)
  const actifs = Number(Boolean(nature)) + Number(Boolean(statut))
  return (
    <>
      <button type="button" className="geste ml-auto shrink-0 md:hidden" aria-haspopup="dialog" aria-expanded={ouvert} onClick={() => setOuvert(true)}>
        <Icon name="filtre" className="size-5" />Filtrer
        {actifs > 0 && <span className="grid size-5 place-items-center rounded-full bg-accent-plein text-mini font-semibold text-white">{actifs}<span className="sr-only"> actifs</span></span>}
      </button>
      {ouvert && (
        <Feuille titre="Filtrer le fil" onClose={() => setOuvert(false)} pied={<>
          <button type="button" className="btn flex-1" disabled={!actifs} onClick={onEffacer}>Effacer</button>
          <button type="button" className="btn btn-plein flex-1" onClick={() => setOuvert(false)}>Voir le fil</button>
        </>}>
          <div className="space-y-4 px-2 pt-1">
            <Choix titre="Nature" valeur={nature} options={[{ value: '', pluriel: 'Toutes' }, ...TYPES]} onChoisir={onNature} />
            {(!nature || nature === 'PROBLEME') && <Choix titre="État du problème" valeur={statut} options={[{ value: '', pluriel: 'Tous' }, ...STATUTS]} onChoisir={onStatut} />}
            {reglable && <Link to="/technologies" className="menu-ligne -mx-2 !w-[calc(100%+1rem)]"><Icon name="reglages" className="size-5 text-ink-2" />Régler les technologies de mon fil<Icon name="chevron-droit" className="ml-auto size-5 text-muted" /></Link>}
          </div>
        </Feuille>
      )}
    </>
  )
}

function Choix({ titre, valeur, options, onChoisir }: { titre: string; valeur: string; options: { value: string; pluriel: ReactNode }[]; onChoisir: (v: string) => void }) {
  return (
    <div role="group" aria-label={titre}>
      <p aria-hidden="true" className="label">{titre}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={valeur === o.value} onClick={() => onChoisir(o.value)}
            className="min-h-11 rounded-full bg-surface-2 px-4 text-sm font-medium transition-colors aria-pressed:bg-accent-plein aria-pressed:text-white">{o.pluriel}</button>
        ))}
      </div>
    </div>
  )
}
