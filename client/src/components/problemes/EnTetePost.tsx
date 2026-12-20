import type { Probleme } from '../../types'
import { dateFr, ilYA } from '../../utils/format'
import { Icon } from '../Icon'
import { Avatar, RoleBadge } from '../ui'
import { StatutBadge, UrgentBadge } from './Badges'

export default function EnTetePost({ probleme: p }: { probleme: Probleme }) {
  const auteur = typeof p.auteur === 'string' ? null : p.auteur
  return (
    <header className="flex flex-wrap items-start gap-3">
      {auteur
        ? <Avatar user={{ id: auteur._id, prenom: auteur.prenom, nom: auteur.nom }} size="post" />
        : <span className="grid size-11 shrink-0 place-items-center rounded-full bg-line text-muted"><Icon name="user" /></span>}
      <div className="min-w-0 flex-1 basis-40">
        <p className="flex flex-wrap items-center gap-1.5 text-[14.5px] font-bold">
          {auteur ? <>{auteur.prenom} {auteur.nom}<RoleBadge role={auteur.role} /></> : 'Compte supprimé'}
        </p>
        <p className="mt-0.5 text-xs text-muted">
          <time dateTime={p.createdAt} title={dateFr(p.createdAt)}>{ilYA(p.createdAt)}</time>
          {' · '}<span className="font-semibold text-violet">{p.categorie?.libelle ?? 'Sans catégorie'}</span>
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">{p.urgent && <UrgentBadge />}<StatutBadge statut={p.statut} /></div>
    </header>
  )
}
