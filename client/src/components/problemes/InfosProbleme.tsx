import type { ReactNode } from 'react'
import type { Probleme } from '../../types'
import { dateFr } from '../../utils/format'

export default function InfosProbleme({ probleme: p }: { probleme: Probleme }) {
  return (
    <aside className="card p-5">
      <h2 className="font-bold">Informations</h2>
      <dl className="mt-3 space-y-3">
        <Info nom="Publié le">{dateFr(p.createdAt)}</Info>
        <Info nom="Catégorie">{p.categorie?.libelle ?? 'Sans catégorie'}</Info>
        <Info nom="Système d'exploitation">{p.systeme || 'Non précisé'}</Info>
        <Info nom="Réponses">{p.nbReponses}</Info>
        <Info nom="Vues">{p.vues}</Info>
      </dl>
    </aside>
  )
}

function Info({ nom, children }: { nom: string; children: ReactNode }) {
  return <div><dt className="text-xs text-muted">{nom}</dt><dd className="mt-0.5 font-medium break-words">{children}</dd></div>
}
