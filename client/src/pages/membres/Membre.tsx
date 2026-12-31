/** Profil public d'un membre (sans e-mail) et son année de contributions. */
import { useParams } from 'react-router-dom'
import { Chargement, Erreur } from '../../components/commun/etats'
import { CommunautesActives, MembresEnLigne } from '../../components/Contexte'
import FicheMembre from '../../components/membres/FicheMembre'
import Registre from '../../components/membres/Registre'
import Page from '../../components/Page'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Utilisateur } from '../../types'

export default function Membre() {
  const { id = '' } = useParams()
  const { data, error, loading, reload } = useApi<{ user: Utilisateur }>(`/utilisateurs/${encodeURIComponent(id)}`)
  useTitre(data && `${data.user.prenom} ${data.user.nom}`)
  if (loading) return <Chargement />
  if (error || !data) return <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
  return <Page aside={<><MembresEnLigne /><CommunautesActives /></>}><FicheMembre user={data.user} /><Registre key={id} id={id} /></Page>
}
