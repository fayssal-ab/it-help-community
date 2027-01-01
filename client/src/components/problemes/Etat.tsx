import type { Probleme, StatutProbleme } from '../../types'
import { STATUTS, libelleType } from '../../utils/problemes'
import { Icon } from '../Icon'
import { NATURES } from './natures'

const COULEURS = { OUVERT: 'text-ink-2', EN_COURS: 'text-attente', RESOLU: 'text-ok' }

/** Cercle vide : ouvert. À moitié plein : en cours. Coche : résolu. La forme suffit, sans la couleur. */
export function Signe({ statut }: { statut: StatutProbleme }) {
  if (statut === 'RESOLU') return <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center rounded-full bg-ok text-fond"><Icon name="check" className="size-2.5 [stroke-width:3.5]" /></span>
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className={`size-3.5 shrink-0 ${COULEURS[statut]}`}>
      <circle cx="7" cy="7" r="5.75" fill="none" stroke="currentColor" strokeWidth="1.75" />
      {statut === 'EN_COURS' && <path d="M7 3.500a3.500 3.500 0 0 1 0 7z" fill="currentColor" />}
    </svg>
  )
}

export function Etat({ statut }: { statut: StatutProbleme }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-meta font-medium whitespace-nowrap ${COULEURS[statut]}`}>
      <Signe statut={statut} />{STATUTS.find((s) => s.value === statut)?.label ?? statut}
    </span>
  )
}

/** Ce qui qualifie une publication : l'état d'un problème, la nature des autres. */
export function Nature({ probleme: p, empile = false }: { probleme: Pick<Probleme, 'type' | 'statut' | 'urgent'>; /** Sur téléphone, l'urgence passe sous l'état, à droite. */ empile?: boolean }) {
  if (p.type !== 'PROBLEME') return <span className="inline-flex items-center gap-1.5 text-meta font-medium whitespace-nowrap text-ink-2"><Icon name={NATURES[p.type].icon} className={`size-4 ${NATURES[p.type].texte}`} />{libelleType(p.type)}</span>
  return (
    <span className={`inline-flex items-center gap-2 ${empile ? 'max-md:flex-col-reverse max-md:items-end max-md:gap-0 max-md:leading-5' : ''}`}>
      {p.urgent && p.statut !== 'RESOLU' && <span className="inline-flex items-center gap-1 text-meta font-semibold text-danger"><Icon name="urgent" className="size-4" />Urgent</span>}
      <Etat statut={p.statut} />
    </span>
  )
}
