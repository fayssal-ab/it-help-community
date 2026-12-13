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
