import { api } from './client'
import type { Probleme, StatutProbleme } from '../types'

export interface FiltresProblemes {
  q?: string
  statut?: string
  categorie?: string
  tag?: string
  page?: number
}

export interface SaisieProbleme {
  titre: string
  description: string
  categorie: string
  tags: string[]
  systeme: string
  urgent: boolean
}

type ProblemeEnregistre = { _id: string; statut: StatutProbleme }

export function cheminProblemes({ page, ...filtres }: FiltresProblemes) {
  const params = new URLSearchParams()
  for (const [cle, valeur] of Object.entries(filtres)) if (valeur) params.set(cle, valeur)
  if (page && page > 1) params.set('page', String(page))
  const query = params.toString()
  return `/problemes${query && `?${query}`}`
}

export const CHEMIN_MES_DEMANDES = '/problemes/mes-demandes'
export const cheminProbleme = (id: string) => `/problemes/${encodeURIComponent(id)}`
export const cheminModification = (id: string) => `${cheminProbleme(id)}?sansVue=1`

export async function publierProbleme(saisie: SaisieProbleme, images: File[]) {
  const form = new FormData()
  form.append('titre', saisie.titre)
  form.append('description', saisie.description)
  form.append('categorie', saisie.categorie)
  form.append('tags', saisie.tags.join(','))
  form.append('systeme', saisie.systeme)
  form.append('urgent', String(saisie.urgent))
  for (const image of images) form.append('images', image)
  const { probleme } = await api.post<{ probleme: ProblemeEnregistre }>('/problemes', form)
  return probleme
}

export function modifierProbleme(id: string, changements: Partial<SaisieProbleme>) {
  const { categorie, ...reste } = changements
  return api.patch<{ message: string; probleme: ProblemeEnregistre }>(cheminProbleme(id), {
    ...reste,
    ...(categorie !== undefined && { categorie: categorie || null }),
  })
}

export const supprimerProbleme = (id: string) => api.del<{ message: string }>(cheminProbleme(id))

export const imageUrl = (chemin: string) => (/^https?:\/\//.test(chemin) ? chemin : `/${chemin.replace(/^\/+/, '')}`)

export const auteurId = (p: Probleme) => (typeof p.auteur === 'string' ? p.auteur : p.auteur?._id)
