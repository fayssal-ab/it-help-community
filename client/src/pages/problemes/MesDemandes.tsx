import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CHEMIN_MES_DEMANDES } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { DiscussionsRecentes, SalonsOuverts } from '../../components/Contexte'
import { Icon } from '../../components/Icon'
import Page from '../../components/Page'
import Publication from '../../components/problemes/Publication'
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
      <EnTetePage titre="Mes publications" action={<Link to="/problemes/nouveau" className="btn btn-plein"><Icon name="plus" className="size-4" />Publier</Link>} />
      {succes && <Alert tone="success">{succes}</Alert>}
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : !actif ? <Vide titre="Vous n'avez encore rien publié" illustration="fil"><Link to="/problemes/nouveau" className="lien">Décrire un problème</Link> ou <Link to="/recherche" className="lien">chercher s'il est déjà résolu</Link>.</Vide>
        : (
          <>
            <div role="group" aria-label="Filtrer" className="carte onglets border-b-0">
              {groupes.map((g) => <button key={g.cle} type="button" className="onglet" aria-pressed={g === actif} onClick={() => setGroupe(g.cle)}>{g.titre} <span className="font-normal text-muted">{g.liste.length}</span></button>)}
            </div>
            {actif.liste.map((p) => (
              <Publication key={p._id} probleme={user ? { ...p, auteur: { _id: user.id, prenom: user.prenom, nom: user.nom, role: user.role, avatar: user.avatar } } : p}
                onSupprime={() => { setSucces('Publication supprimée'); reload() }} />
            ))}
          </>
        )}
    </Page>
  )
}
