import type { ReactNode } from 'react'
import type { Utilisateur } from '../../types'
import { compter } from '../../utils/format'
import Tags from '../problemes/Tags'
import { Avatar } from '../ui'

const ROLES = { User: 'Membre', Helper: 'Helper', Admin: 'Administrateur' }

export default function FicheMembre({ user: u, children }: { user: Utilisateur; children?: ReactNode }) {
  const depuis = new Date(u.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
  return (
    <header className="flex flex-col gap-4 border-b border-line px-4 py-5 sm:flex-row sm:gap-5">
      <Avatar user={u} taille="lg" enLigne={u.enLigne} />
      <div className="min-w-0 flex-1">
        <h1 className="titre-page">{u.prenom} {u.nom}</h1>
        <p className="text-sm text-ink-2">{ROLES[u.role]} depuis {depuis}{u.role !== 'User' && `, ${compter(u.nbreReponses, 'réponse')}`}{u.enLigne && <span className="text-ok">, en ligne</span>}</p>
        {u.bio && <p className="mt-2.5 max-w-xl break-words whitespace-pre-line">{u.bio}</p>}
        <dl className="mt-3 space-y-2 text-sm empty:hidden">
          {u.specialites.length > 0 && <div className="flex flex-wrap items-center gap-1.5"><dt className="w-24 text-muted">Spécialités</dt><dd className="flex flex-wrap gap-1.5"><Tags tags={u.specialites} /></dd></div>}
          {u.interets.length > 0 && <div className="flex flex-wrap items-center gap-1.5"><dt className="w-24 text-muted">Suit</dt><dd className="flex flex-wrap gap-1.5"><Tags tags={u.interets} /></dd></div>}
        </dl>
        {children}
      </div>
    </header>
  )
}
