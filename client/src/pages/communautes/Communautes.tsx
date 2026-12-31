import { Link } from 'react-router-dom'
import { CHEMIN_COMMUNAUTES } from '../../api/social'
import BoutonSuivre from '../../components/BoutonSuivre'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { DiscussionsRecentes, MembresEnLigne } from '../../components/Contexte'
import Page from '../../components/Page'
import { EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Communaute } from '../../types'
import { compter } from '../../utils/format'

export default function Communautes() {
  const { data, error, loading, reload } = useApi<{ communautes: Communaute[] }>(CHEMIN_COMMUNAUTES)
  useTitre('Communautés')
  return (
    <Page aside={<><DiscussionsRecentes /><MembresEnLigne /></>}>
      <EnTetePage titre="Communautés">Les publications des communautés que vous rejoignez arrivent dans « Pour vous ».</EnTetePage>
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.communautes.length === 0 ? <Vide titre="Aucune communauté">Un administrateur peut en créer depuis la page Catégories.</Vide>
        : (
          <ul>
            {data.communautes.map((c) => (
              <li key={c._id} className="flex items-center gap-4 border-b border-line px-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <h2 className="titre-section"><Link to={`/communautes/${c._id}`} className="hover:text-accent">{c.libelle}</Link></h2>
                  {c.description && <p className="text-sm break-words text-ink-2">{c.description}</p>}
                  <p className="meta mt-0.5">{compter(c.membres, 'membre')}, {compter(c.publications, 'publication')}{c.cetteSemaine > 0 && ` dont ${c.cetteSemaine} cette semaine`}</p>
                </div>
                <BoutonSuivre communaute={c._id} nom={c.libelle} onChange={reload} />
              </li>
            ))}
          </ul>
        )}
    </Page>
  )
}
