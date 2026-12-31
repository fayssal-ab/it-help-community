/** Profil public d'un membre (sans e-mail). Le sien s'ouvre dans « Mon profil », avec l'édition. */
import { Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur } from '../../components/commun/etats'
import ProfilMembre from '../../components/membres/ProfilMembre'
import Page from '../../components/Page'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Utilisateur } from '../../types'

export default function Membre() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const soi = user?.id === id
  const { data, error, loading, reload } = useApi<{ user: Utilisateur }>(soi ? null : `/utilisateurs/${encodeURIComponent(id)}`)
  useTitre(data && `${data.user.prenom} ${data.user.nom}`)
  if (soi) return <Navigate to="/profil" replace />
  if (loading) return <Page large><Chargement /></Page>
  if (error || !data) return <Page><Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} /></Page>
  return <ProfilMembre key={id} user={data.user} />
}
