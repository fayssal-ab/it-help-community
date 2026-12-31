import type { Role, TypePublication, Utilisateur } from '../../types'
import type { IconName } from '../Icon'
import type { PictoName } from '../Pictos'

export interface Lien {
  to: string
  label: string
  icon: IconName
  picto: PictoName
  /** Présent dans les onglets de la barre du haut */
  onglet?: boolean
  membre?: boolean
  roles?: Role[]
  /** Seconde touche du raccourci « G puis… » */
  touche?: string
}

/** Toutes les entrées de navigation. Ajoutez vos liens ici. */
export const LIENS: Lien[] = [
  { to: '/', label: 'Accueil', icon: 'accueil', picto: 'accueil', onglet: true, touche: 'a' },
  { to: '/salons', label: "Salons d'aide", icon: 'salon', picto: 'salons', onglet: true, touche: 's' },
  { to: '/communautes', label: 'Communautés', icon: 'communautes', picto: 'communautes', onglet: true, touche: 'c' },
  { to: '/technologies', label: 'Technologies', icon: 'index', picto: 'technologies', onglet: true, touche: 't' },
  { to: '/sans-reponse', label: 'Sans réponse', icon: 'attente', picto: 'sans-reponse', onglet: true, touche: 'r' },
  { to: '/signets', label: 'Signets', icon: 'signet', picto: 'signets', membre: true, touche: 'm' },
  { to: '/mes-demandes', label: 'Mes publications', icon: 'liste', picto: 'publications', membre: true, touche: 'p' },
  { to: '/admin', label: 'Administration', icon: 'bouclier', picto: 'administration', roles: ['Admin'] },
  { to: '/admin/categories', label: 'Catégories', icon: 'dossier', picto: 'categories', roles: ['Admin'] },
]

export const liensDe = (user: Utilisateur | null) => LIENS.filter((l) => (l.roles ? user && l.roles.includes(user.role) : user || !l.membre))

/** Une fiche de salon garde l'onglet Salons actif, mais /admin/categories n'est pas /admin. */
export function estActif(to: string, pathname: string) {
  if (to === '/') return pathname === '/' || pathname === '/problemes'
  return pathname === to || (to !== '/admin' && pathname.startsWith(`${to}/`))
}

export const CREER: { type: TypePublication; label: string; texte: string; icon: IconName; teinte: string }[] = [
  { type: 'PROBLEME', label: 'Question', texte: 'Quelque chose ne marche pas', icon: 'question', teinte: 'bg-p-corail/15 text-p-corail' },
  { type: 'DISCUSSION', label: 'Discussion', texte: 'Recueillir des avis', icon: 'discussion', teinte: 'bg-p-bleu/15 text-p-bleu' },
  { type: 'ARTICLE', label: 'Article', texte: 'Transmettre une méthode', icon: 'article', teinte: 'bg-p-menthe/15 text-p-menthe' },
  { type: 'PROJET', label: 'Projet', texte: 'Trouver des coéquipiers', icon: 'projet', teinte: 'bg-p-violet/15 text-p-violet' },
]
