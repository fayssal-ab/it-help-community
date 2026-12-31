import { api } from './client'
import { cheminProbleme } from './problemes'
import type { Probleme, Reponse } from '../types'

/** Ce qui change sur le problème quand on répond, accepte ou clôture. */
export type SuiviProbleme = Pick<Probleme, 'statut' | 'nbReponses' | 'resoluLe'>

const cheminReponse = (id: string) => `/reponses/${encodeURIComponent(id)}`

export const cheminReponses = (problemeId: string) => `${cheminProbleme(problemeId)}/reponses`
export const repondre = (problemeId: string, contenu: string) =>
  api.post<{ reponse: Reponse; probleme: SuiviProbleme }>(cheminReponses(problemeId), { contenu })
export const modifierReponse = (id: string, contenu: string) => api.patch<{ reponse: Reponse }>(cheminReponse(id), { contenu })
export const accepterReponse = (id: string) => api.post<{ reponse: Reponse; probleme: SuiviProbleme }>(`${cheminReponse(id)}/accepter`)
export const cloturerProbleme = (problemeId: string) => api.post<{ probleme: SuiviProbleme }>(`${cheminProbleme(problemeId)}/cloturer`)
