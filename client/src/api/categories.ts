import { api } from './client'
import type { Categorie } from '../types'

export const CHEMIN_CATEGORIES = '/categories'
export type SaisieCategorie = Pick<Categorie, 'libelle' | 'description'>

export const creerCategorie = (saisie: SaisieCategorie) => api.post<{ categorie: Categorie }>(CHEMIN_CATEGORIES, saisie)
export const modifierCategorie = (id: string, saisie: SaisieCategorie) => api.patch<{ categorie: Categorie }>(`${CHEMIN_CATEGORIES}/${id}`, saisie)
export const supprimerCategorie = (id: string) => api.del<{ message: string }>(`${CHEMIN_CATEGORIES}/${id}`)
