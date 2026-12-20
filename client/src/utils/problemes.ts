/** Libellés et règles d'affichage des problèmes (Partie 2). */
import { auteurId } from '../api/problemes'
import type { Probleme, StatutProbleme, Utilisateur } from '../types'

export const STATUTS: { value: StatutProbleme; label: string; pluriel: string; cls: string }[] = [
  { value: 'OUVERT', label: 'Ouvert', pluriel: 'Ouverts', cls: 'bg-blue-bg text-[#1F4CC2]' },
  { value: 'EN_COURS', label: 'En cours', pluriel: 'En cours', cls: 'bg-amber-bg text-[#8A5200]' },
  { value: 'RESOLU', label: 'Résolu', pluriel: 'Résolus', cls: 'bg-green-bg text-[#0E6B47]' },
]

/** Affichage seulement : le serveur vérifie lui aussi que c'est l'auteur ou un Admin. */
export const peutGerer = (user: Utilisateur | null, p: Probleme) =>
  Boolean(user && (user.role === 'Admin' || auteurId(p) === user.id))
