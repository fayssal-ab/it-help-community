import { api } from './client'
import type { DocumentSalon, MessageSalon, Reponse, Salon } from '../types'

export const CHEMIN_SALONS = '/salons'
const chemin = (id: string) => `/salons/${encodeURIComponent(id)}`

export const ouvrirSalon = (probleme: string) => api.post<{ salon: { _id: string } }>(CHEMIN_SALONS, { probleme })
export const lireSalon = (id: string, apres?: string) => api.get<{ salon: Salon; messages: MessageSalon[] }>(`${chemin(id)}${apres ? `?apres=${apres}` : ''}`)
export const rejoindreSalon = (id: string) => api.post(`${chemin(id)}/rejoindre`)
export const quitterSalon = (id: string) => api.post(`${chemin(id)}/quitter`)
export const fermerSalon = (id: string) => api.post(`${chemin(id)}/fermer`)
export const envoyerMessage = (id: string, message: { type: 'TEXTE' | 'CODE'; contenu: string; langage?: string }) => api.post<{ message: MessageSalon }>(`${chemin(id)}/messages`, message)
export const enregistrerSolution = (id: string, contenu: string, version: number) => api.patch<{ document: DocumentSalon }>(`${chemin(id)}/document`, { contenu, version })
export const publierSolution = (id: string) => api.post<{ reponse: Reponse }>(`${chemin(id)}/publier`)
