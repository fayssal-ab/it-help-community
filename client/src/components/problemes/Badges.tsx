import type { StatutProbleme } from '../../types'
import { Icon } from '../Icon'
import { STATUTS } from '../../utils/problemes'

export function StatutBadge({ statut }: { statut: StatutProbleme }) {
  const s = STATUTS.find((x) => x.value === statut)
  return <span className={`rounded-md px-2 py-0.5 text-[11.5px] font-bold ${s?.cls}`}>{s?.label ?? statut}</span>
}

export function UrgentBadge() {
  return <span className="inline-flex items-center gap-1 rounded-md bg-coral-bg px-2 py-0.5 text-[11.5px] font-bold text-[#A8301A]"><Icon name="zap" className="size-3" />Urgent</span>
}
