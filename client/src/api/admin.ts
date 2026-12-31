import { api } from './client'
import type { SuiviProbleme } from './reponses'
import type { Role, StatutCompte, Utilisateur } from '../types'

export const CHEMIN_STATS = '/admin/stats'

export function cheminComptes(q: string, statut: string) {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (statut) params.set('statut', statut)
  const query = params.toString()
  return `/admin/utilisateurs${query && `?${query}`}`
}

export const changerStatut = (id: string, statut: StatutCompte) => api.patch<{ user: Utilisateur }>(`/admin/utilisateurs/${id}`, { statut })
export const modererProbleme = (id: string) => api.del<{ message: string }>(`/admin/problemes/${id}`)
/** `probleme` : son statut et son nombre de réponses après la suppression. */
export const modererReponse = (id: string) => api.del<{ message: string; probleme: SuiviProbleme | null }>(`/admin/reponses/${id}`)
export const changerRole = (id: string, role: Role) => api.patch<{ user: Utilisateur }>(`/admin/utilisateurs/${id}`, { role })
