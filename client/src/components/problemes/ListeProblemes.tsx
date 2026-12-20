import { cheminProblemes, type FiltresProblemes } from '../../api/problemes'
import { useApi } from '../../hooks/useApi'
import type { Pagination, Probleme } from '../../types'
import { Chargement, Erreur, Vide } from '../commun/etats'
import { compter } from '../../utils/format'
import ProblemeCard from './ProblemeCard'

interface Props { filtres: FiltresProblemes; onPage: (page: number) => void; vide: string }

export default function ListeProblemes({ filtres, onPage, vide }: Props) {
  const { data, error, loading, reload } = useApi<{ problemes: Probleme[]; pagination: Pagination }>(cheminProblemes(filtres))
  if (loading) return <Chargement />
  if (error || !data) return <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />

  const { problemes, pagination } = data
  if (pagination.total === 0) return <Vide titre={vide} />
  if (problemes.length === 0) {
    return <Vide titre="Cette page n'existe pas"><button type="button" className="btn mt-2" onClick={() => onPage(1)}>Revenir à la première page</button></Vide>
  }
  return (
    <div className="space-y-5">
      <p role="status" className="text-xs text-muted">{compter(pagination.total, 'problème')}</p>
      {problemes.map((p) => <ProblemeCard key={p._id} probleme={p} />)}
      {pagination.pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-3 pt-4">
          <button type="button" className="btn" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>Précédent</button>
          <span className="text-muted">Page {pagination.page} sur {pagination.pages}</span>
          <button type="button" className="btn" disabled={pagination.page >= pagination.pages} onClick={() => onPage(pagination.page + 1)}>Suivant</button>
        </nav>
      )}
    </div>
  )
}
