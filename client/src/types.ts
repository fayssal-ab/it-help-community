export type Role = 'User' | 'Helper' | 'Admin'
export type StatutCompte = 'ACTIF' | 'SUSPENDU'

export interface Utilisateur {
  id: string
  nom: string
  prenom: string
  email?: string
  role: Role
  statut: StatutCompte
  bio: string
  avatar: string
  /** Technologies suivies et communautés rejointes : elles composent le fil « Pour vous » */
  interets: string[]
  communautes: string[]
  enLigne: boolean
  specialites: string[]
  nbreReponses: number
  createdAt: string
}

export type TypePublication = 'PROBLEME' | 'DISCUSSION' | 'ARTICLE' | 'PROJET'
export type StatutProbleme = 'OUVERT' | 'EN_COURS' | 'RESOLU'

export interface Categorie {
  _id: string
  libelle: string
  description: string
}

export interface AuteurProbleme {
  _id: string
  prenom: string
  nom: string
  role: Role
  avatar?: string
}

export type TypeReaction = 'UTILE' | 'MEME_PROBLEME' | 'MERCI'
export interface EtatReactions {
  reactions: Partial<Record<TypeReaction, number>>
  mesReactions: TypeReaction[]
}

export interface Piece { nom: string; chemin: string; taille: number }

export interface Probleme extends Partial<EtatReactions> {
  _id: string
  type: TypePublication
  titre: string
  description: string
  images: string[]
  pieces?: Piece[]
  categorie: Pick<Categorie, '_id' | 'libelle'> | null
  tags: string[]
  systeme: string
  urgent: boolean
  auteur: AuteurProbleme | string | null
  statut: StatutProbleme
  resoluLe?: string | null
  vues: number
  nbReponses: number
  createdAt: string
  updatedAt: string
  nbCommentaires?: number
  solution?: { _id: string; auteur: AuteurProbleme | null; extrait: string; collective: boolean } | null
  /** Salon d'aide ouvert */
  salon?: { _id: string; participants: number } | null
  signet?: boolean
}

export interface Technologie {
  nom: string
  total: number
  /** Problèmes résolus et articles */
  documentes: number
  entrees: { _id: string; titre: string; type: TypePublication }[]
}

export interface Contribution {
  _id: string
  nature: 'PUBLICATION' | 'REPONSE' | 'COMMENTAIRE'
  type?: TypePublication
  acceptee?: boolean
  date: string
  probleme: string
  titre: string
}

export interface Reponse extends Partial<EtatReactions> {
  _id: string
  probleme: string
  auteur: AuteurProbleme | null
  contenu: string
  estAcceptee: boolean
  votes: number
  /** Rédigée à plusieurs dans un salon d'aide */
  salon?: string | null
  contributeurs?: AuteurProbleme[]
  createdAt: string
  updatedAt: string
}

export type CibleCommentaire = 'Probleme' | 'Reponse'

export interface Commentaire {
  _id: string
  cible: CibleCommentaire
  cibleId: string
  auteur: AuteurProbleme | null
  contenu: string
  createdAt: string
}

export interface StatsAdmin {
  utilisateurs: number
  helpers: number
  suspendus: number
  problemes: number
  resolus: number
  reponses: number
  commentaires: number
}

export interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

export interface Communaute {
  _id: string
  libelle: string
  description: string
  membres: number
  publications: number
  cetteSemaine: number
}

export interface MembrePresent extends AuteurProbleme { enLigne: boolean; vuLe: string }

export interface ResultatsRecherche {
  publications: Pick<Probleme, '_id' | 'titre' | 'type' | 'statut' | 'nbReponses' | 'createdAt'>[]
  solutions: { _id: string; auteur: AuteurProbleme | null; probleme: { _id: string; titre: string }; extrait: string }[]
  technologies: { nom: string; total: number }[]
  membres: (AuteurProbleme & { specialites: string[]; nbreReponses: number })[]
}

export interface DocumentSalon {
  contenu: string
  version: number
  modifiePar: AuteurProbleme | null
  contributeurs: AuteurProbleme[]
}

export interface Salon {
  _id: string
  probleme: Pick<Probleme, '_id' | 'titre' | 'description' | 'statut' | 'tags' | 'systeme' | 'auteur'>
  hote: AuteurProbleme | null
  statut: 'OUVERT' | 'FERME'
  motifFermeture: 'PUBLIE' | 'RESOLU' | 'MANUEL' | 'INACTIF' | null
  expireLe: string
  updatedAt: string
  participants: { user: AuteurProbleme; present: boolean }[]
  document: DocumentSalon
  reponse: string | null
}

export interface MessageSalon {
  _id: string
  auteur: AuteurProbleme | null
  type: 'TEXTE' | 'CODE' | 'SYSTEME'
  contenu: string
  langage: string
  createdAt: string
}

export type TypeNotification = 'REPONSE' | 'COMMENTAIRE' | 'REPONSE_ACCEPTEE' | 'REACTION' | 'SALON_OUVERT' | 'SOLUTION_PUBLIEE'

export interface NotificationMembre {
  _id: string
  type: TypeNotification
  acteur: AuteurProbleme | null
  probleme: Pick<Probleme, '_id' | 'titre' | 'type'>
  /** La réponse concernée, si l'événement ne porte pas sur la publication elle-même */
  reponse: string | null
  commentaire: string | null
  salon: string | null
  reaction: TypeReaction | null
  lue: boolean
  createdAt: string
}
