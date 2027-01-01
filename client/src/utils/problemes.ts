/** Libellés et règles d'affichage des publications. */
import { auteurId } from '../api/problemes'
import type { Probleme, StatutProbleme, TypePublication, TypeReaction, Utilisateur } from '../types'

export const STATUTS: { value: StatutProbleme; label: string; pluriel: string }[] = [
  { value: 'OUVERT', label: 'Ouvert', pluriel: 'Ouverts' },
  { value: 'EN_COURS', label: 'En cours', pluriel: 'En cours' },
  { value: 'RESOLU', label: 'Résolu', pluriel: 'Résolus' },
]

export const TYPES: { value: TypePublication; label: string; pluriel: string; usage: string }[] = [
  { value: 'PROBLEME', label: 'Problème', pluriel: 'Problèmes', usage: 'Quelque chose ne marche pas. Les Helpers répondent, vous retenez la solution.' },
  { value: 'DISCUSSION', label: 'Discussion', pluriel: 'Discussions', usage: 'Une question ouverte, sans bonne réponse unique.' },
  { value: 'ARTICLE', label: 'Article', pluriel: 'Articles', usage: 'Une méthode ou une connaissance que vous voulez transmettre.' },
  { value: 'PROJET', label: 'Projet', pluriel: 'Projets', usage: 'Un travail en cours, pour lequel vous cherchez des personnes.' },
]

export const libelleType = (type: TypePublication) => TYPES.find((t) => t.value === type)?.label ?? type

/** Affichage seulement : le serveur vérifie lui aussi que c'est l'auteur ou un Admin. */
export const peutGerer = (user: Utilisateur | null, p: Probleme) =>
  Boolean(user && (user.role === 'Admin' || auteurId(p) === user.id))

/** « Moi aussi » s'adresse à ceux qui rencontrent le problème, pas à son auteur. */
export const reactionsPossibles = (user: Utilisateur | null, p: Probleme): TypeReaction[] =>
  p.type !== 'PROBLEME' ? ['UTILE', 'MERCI'] : user && auteurId(p) === user.id ? ['UTILE'] : ['MEME_PROBLEME', 'UTILE']
