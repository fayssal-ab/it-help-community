import { api } from './client'
import type { CibleCommentaire, EtatReactions, TypeReaction, Utilisateur } from '../types'

export const reagir = (cible: CibleCommentaire, cibleId: string, type: TypeReaction, actif: boolean) =>
  actif ? api.post<EtatReactions>('/reactions', { cible, cibleId, type }) : api.del<EtatReactions>(`/reactions/${cible}/${cibleId}/${type}`)

export const CHEMIN_SIGNETS = '/signets'
export const marquer = (id: string, actif: boolean) => (actif ? api.post<{ signet: boolean }>(`/signets/${id}`) : api.del<{ signet: boolean }>(`/signets/${id}`))

export const CHEMIN_COMMUNAUTES = '/communautes'
export const adherer = (id: string, actif: boolean) =>
  actif ? api.post<{ user: Utilisateur }>(`/communautes/${id}/adhesion`) : api.del<{ user: Utilisateur }>(`/communautes/${id}/adhesion`)

export const suivreTechnologies = (interets: string[]) => api.patch<{ user: Utilisateur }>('/utilisateurs/moi', { interets })
export const CHEMIN_PRESENCE = '/utilisateurs/presence'
export const cheminRecherche = (q: string) => `/recherche?${new URLSearchParams({ q })}`
