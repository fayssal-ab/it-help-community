/** Les questions sans réponse : la plus ancienne d'abord, avec son temps d'attente. */
import { Link } from 'react-router-dom'
import { cheminProblemes } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import PaginationListe from '../../components/commun/PaginationListe'
import { MembresEnLigne, ProblemeDuJour, SalonsOuverts } from '../../components/Contexte'
import Page from '../../components/Page'
import Tags from '../../components/problemes/Tags'
import { Avatar, EnTetePage, Membre } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useFiltres } from '../../hooks/useFiltres'
import { useTitre } from '../../hooks/useTitre'
import type { Pagination, Probleme } from '../../types'
import { attente, extrait, normaliser } from '../../utils/format'

export default function SansReponse() {
  const { user } = useAuth()
  const { filtres: { page }, allerPage } = useFiltres()
  const { data, error, loading, reload } = useApi<{ problemes: Probleme[]; pagination: Pagination }>(cheminProblemes({ sansReponse: '1', page }))
  useTitre('Sans réponse')

  const helper = Boolean(user && user.role !== 'User')
  const specialites = new Set((helper ? user!.specialites : []).map(normaliser))
  const dansMesCordes = (p: Probleme) => [...p.tags, p.categorie?.libelle ?? ''].some((t) => specialites.has(normaliser(t)))

  return (
    <Page aside={<><ProblemeDuJour /><SalonsOuverts /><MembresEnLigne /></>}>
      <EnTetePage titre="Sans réponse">Le plus ancien en premier. Même une question de précision en commentaire aide à avancer.</EnTetePage>
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.problemes.length === 0 ? <Vide titre="Aucune question en attente">Chaque problème publié a reçu au moins une réponse.</Vide>
        : (
          <>
            <ol>
              {data.problemes.map((p) => (
                <li key={p._id} className="flex gap-3 border-b border-line px-4 py-4">
                  <Avatar user={typeof p.auteur === 'string' ? null : p.auteur} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 text-[13px]"><Membre auteur={p.auteur} className="text-sm" /><span className="font-medium text-attente">attend depuis {attente(p.createdAt)}</span>{p.urgent && <span className="font-semibold text-danger">Urgent</span>}</p>
                    <h2 className="titre mt-0.5 text-[16px] leading-[1.4]"><Link to={`/problemes/${p._id}`} className="hover:text-accent">{p.titre}</Link></h2>
                    <p className="mt-1 line-clamp-2 break-words text-ink-2">{extrait(p.description)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Tags tags={p.tags} />
                      {dansMesCordes(p) && <span className="ml-1 text-[13px] font-medium text-accent">Dans vos spécialités</span>}
                      <Link to={`/problemes/${p._id}${helper ? '#repondre' : ''}`} aria-label={`${helper ? 'Répondre à' : 'Lire'} « ${p.titre} »`} className="btn btn-petit ml-auto">{helper ? 'Répondre' : 'Lire'}</Link>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <PaginationListe pagination={data.pagination} onPage={allerPage} />
          </>
        )}
    </Page>
  )
}
