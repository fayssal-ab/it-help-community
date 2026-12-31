import { Link } from 'react-router-dom'
import { CHEMIN_SALONS } from '../../api/salons'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { MembresEnLigne, Visages } from '../../components/Contexte'
import Page, { Bloc } from '../../components/Page'
import Tags from '../../components/problemes/Tags'
import { EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Salon } from '../../types'
import { compter, extrait, ilYA } from '../../utils/format'

export default function Salons() {
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<{ salons: Salon[] }>(CHEMIN_SALONS, 30_000)
  useTitre("Salons d'aide")
  return (
    <Page aside={<>
      <Bloc titre="Comment ça marche">
        <ol className="list-decimal space-y-2 pl-4 text-sm text-ink-2">
          <li>L'auteur d'un problème, ou un Helper, ouvre un salon depuis la question.</li>
          <li>Les membres y échangent des messages et du code, et rédigent la solution dans un document commun.</li>
          <li>Un Helper publie cette solution comme réponse. Le salon se ferme, son contenu reste lisible.</li>
        </ol>
        <p className="meta mt-3">Sans activité pendant 24 heures, un salon se ferme seul.</p>
      </Bloc>
      <MembresEnLigne />
    </>}>
      <EnTetePage titre="Salons d'aide">Des questions difficiles, travaillées à plusieurs en ce moment.</EnTetePage>
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.salons.length === 0 ? <Vide titre="Aucun salon ouvert">Ouvrez-en un depuis une question <Link to="/sans-reponse" className="lien">sans réponse</Link>.</Vide>
        : (
          <ul>
            {data.salons.map((s) => {
              const presents = s.participants.filter((p) => p.present).length
              const dedans = s.participants.some((p) => p.user._id === user?.id)
              return (
                <li key={s._id} className="border-b border-line px-4 py-4">
                  <div className="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <h2 className="titre text-[16px] leading-[1.4]"><Link to={`/salons/${s._id}`} className="hover:text-accent">{s.probleme.titre}</Link></h2>
                      <p className="mt-1 line-clamp-2 break-words text-ink-2">{s.document.contenu ? `Solution en cours : ${extrait(s.document.contenu)}` : extrait(s.probleme.description)}</p>
                    </div>
                    <Link to={`/salons/${s._id}`} aria-label={`Entrer dans le salon « ${s.probleme.titre} »`} className="btn btn-petit">{dedans ? 'Reprendre' : 'Entrer'}</Link>
                  </div>
                  <div className="meta mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <Visages membres={s.participants.map((p) => p.user)} />
                    <span>{compter(s.participants.length, 'participant')}{presents > 0 && <span className="text-ok">, {compter(presents, 'présent')}</span>}</span>
                    <span>actif {ilYA(s.updatedAt)}</span>
                    <span className="flex flex-wrap gap-1.5"><Tags tags={s.probleme.tags} /></span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
    </Page>
  )
}
