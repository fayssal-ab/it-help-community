import type { ReactNode } from 'react'
import { cheminProblemes, type FiltresProblemes } from '../../api/problemes'
import { useApi } from '../../hooks/useApi'
import type { Pagination, Probleme } from '../../types'
import { Chargement, Erreur, Vide } from '../commun/etats'
import PaginationListe from '../commun/PaginationListe'
import Publication from './Publication'

interface Props { filtres: FiltresProblemes; onPage: (page: number) => void; vide: string; aide?: ReactNode }

export default function ListeProblemes({ filtres, onPage, vide, aide }: Props) {
  const { data, error, loading, reload } = useApi<{ problemes: Probleme[]; pagination: Pagination }>(cheminProblemes(filtres))
  if (loading) return <Chargement />
  if (error || !data) return <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />

  const { problemes, pagination } = data
  if (pagination.total === 0) return <Vide titre={vide} illustration={filtres.q || filtres.tag ? 'recherche' : 'fil'}>{aide}</Vide>
  if (problemes.length === 0) {
    return <Vide titre="Cette page n'existe pas"><button type="button" className="btn mt-2" onClick={() => onPage(1)}>Revenir à la première page</button></Vide>
  }
  return (
    <>
      {problemes.map((p) => <Publication key={p._id} probleme={p} />)}
      <PaginationListe pagination={pagination} onPage={onPage} />
    </>
  )
}
