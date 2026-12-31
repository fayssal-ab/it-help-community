import type { Probleme, StatutProbleme } from '../../types'
import { STATUTS, libelleType } from '../../utils/problemes'
import { Icon } from '../Icon'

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
    <span className={`inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap ${COULEURS[statut]}`}>
      <Signe statut={statut} />{STATUTS.find((s) => s.value === statut)?.label ?? statut}
    </span>
  )
}

/** Ce qui qualifie une publication : l'état d'un problème, la nature des autres. */
export function Nature({ probleme: p }: { probleme: Pick<Probleme, 'type' | 'statut' | 'urgent'> }) {
  if (p.type !== 'PROBLEME') return <span className="text-[13px] font-medium text-ink-2">{libelleType(p.type)}</span>
  return (
    <span className="inline-flex items-center gap-2">
      {p.urgent && p.statut !== 'RESOLU' && <span className="text-[13px] font-semibold text-danger">Urgent</span>}
      <Etat statut={p.statut} />
    </span>
  )
}
