import { api } from './client'
import type { CibleCommentaire, Commentaire } from '../types'

export const cheminCommentaires = (cible: CibleCommentaire, cibleId: string) => `/commentaires?${new URLSearchParams({ cible, cibleId })}`
export const commenter = (cible: CibleCommentaire, cibleId: string, contenu: string) =>
  api.post<{ commentaire: Commentaire }>('/commentaires', { cible, cibleId, contenu })
export const supprimerCommentaire = (id: string) => api.del<{ message: string }>(`/commentaires/${encodeURIComponent(id)}`)
