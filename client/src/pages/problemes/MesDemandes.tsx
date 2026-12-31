import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CHEMIN_MES_DEMANDES } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { DiscussionsRecentes, SalonsOuverts } from '../../components/Contexte'
import Page from '../../components/Page'
import Publication from '../../components/problemes/Publication'
import SupprimerProbleme from '../../components/problemes/SupprimerProbleme'
import { Alert, EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Probleme } from '../../types'
import { STATUTS } from '../../utils/problemes'

export default function MesDemandes() {
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<{ problemes: Probleme[] }>(CHEMIN_MES_DEMANDES)
  const [succes, setSucces] = useState<string | null>(null)
  const [groupe, setGroupe] = useState('')
  useTitre('Mes publications')

  const publications = data?.problemes ?? []
  const groupes = [
    { cle: '', titre: 'Toutes', liste: publications },
    ...STATUTS.map((s) => ({ cle: s.value as string, titre: s.pluriel, liste: publications.filter((p) => p.type === 'PROBLEME' && p.statut === s.value) })),
    { cle: 'autres', titre: 'Discussions, articles, projets', liste: publications.filter((p) => p.type !== 'PROBLEME') },
  ].filter((g) => g.liste.length > 0)
  const actif = groupes.find((g) => g.cle === groupe) ?? groupes[0]

  return (
    <Page aside={<><SalonsOuverts /><DiscussionsRecentes /></>}>
      <EnTetePage titre="Mes publications" />
      {succes && <div className="p-4"><Alert tone="success">{succes}</Alert></div>}
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : !actif ? <Vide titre="Vous n'avez encore rien publié"><Link to="/problemes/nouveau" className="lien">Décrire un problème</Link> ou <Link to="/recherche" className="lien">chercher s'il est déjà résolu</Link>.</Vide>
        : (
          <>
            <div role="group" aria-label="Filtrer" className="onglets">
              {groupes.map((g) => <button key={g.cle} type="button" className="onglet" aria-pressed={g === actif} onClick={() => setGroupe(g.cle)}>{g.titre} <span className="font-normal text-muted">{g.liste.length}</span></button>)}
            </div>
            {actif.liste.map((p) => (
              <Publication key={p._id} probleme={user ? { ...p, auteur: { _id: user.id, prenom: user.prenom, nom: user.nom, role: user.role, avatar: user.avatar } } : p} actions={
                <>
                  <Link to={`/problemes/${p._id}/modifier`} className="action">Modifier</Link>
                  <SupprimerProbleme probleme={p} onDeleted={() => { setSucces('Publication supprimée'); reload() }} />
                </>
              } />
            ))}
          </>
        )}
    </Page>
  )
}
