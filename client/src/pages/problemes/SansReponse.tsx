/** Les questions sans réponse : la plus ancienne d'abord, avec son temps d'attente. */
import { Link } from 'react-router-dom'
import { cheminProblemes } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import PaginationListe from '../../components/commun/PaginationListe'
import { MembresEnLigne, ProblemeDuJour, SalonsOuverts } from '../../components/Contexte'
import { Icon } from '../../components/Icon'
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
        : data.problemes.length === 0 ? <Vide titre="Aucune question en attente" illustration="reponses">Chaque problème publié a reçu au moins une réponse.</Vide>
        : (
          <>
            <ol className="space-y-4 max-md:space-y-2">
              {data.problemes.map((p) => (
                <li key={p._id} className="carte p-4">
                  <div className="flex items-start gap-3">
                    <Avatar user={typeof p.auteur === 'string' ? null : p.auteur} />
                    <div className="min-w-0 flex-1">
                      <Membre auteur={p.auteur} className="max-w-full align-top text-corps leading-5" />
                      {p.categorie && <p className="text-meta leading-5 text-muted">dans <Link to={`/communautes/${p.categorie._id}`} className="font-medium text-ink-2 hover:underline">{p.categorie.libelle}</Link></p>}
                    </div>
                    <p className="flex flex-col items-end gap-0.5 text-meta">
                      <span className="inline-flex items-center gap-1 font-medium text-attente"><Icon name="attente" className="size-4" /><span className="sr-only">Attend depuis </span>{attente(p.createdAt)}</span>
                      {p.urgent && <span className="inline-flex items-center gap-1 font-semibold text-danger"><Icon name="urgent" className="size-4" />Urgent</span>}
                    </p>
                  </div>
                  <h2 className="titre-carte mt-2.5"><Link to={`/problemes/${p._id}`} className="hover:underline">{p.titre}</Link></h2>
                  <p className="mt-1 line-clamp-2 break-words text-ink-2">{extrait(p.description)}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <Tags tags={p.tags} />
                    {dansMesCordes(p) && <span className="ml-1 inline-flex items-center gap-1 text-meta font-medium text-accent"><Icon name="check" className="size-4" />Dans vos spécialités</span>}
                    <Link to={`/problemes/${p._id}${helper ? '#repondre' : ''}`} aria-label={`${helper ? 'Répondre à' : 'Lire'} « ${p.titre} »`} className={`btn ml-auto ${helper ? 'btn-plein' : ''}`}>{helper ? 'Répondre' : 'Lire'}</Link>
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
