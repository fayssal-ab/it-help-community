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
  specialites: string[]
  nbreReponses: number
  createdAt: string
}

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
}

export interface Probleme {
  _id: string
  titre: string
  description: string
  images: string[]
  categorie: Pick<Categorie, '_id' | 'libelle'> | null
  tags: string[]
  systeme: string
  urgent: boolean
  auteur: AuteurProbleme | string | null
  statut: StatutProbleme
  vues: number
  nbReponses: number
  createdAt: string
  updatedAt: string
}

export interface Reponse {
  _id: string
  probleme: string
  auteur: AuteurProbleme | null
  contenu: string
  estAcceptee: boolean
  votes: number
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
