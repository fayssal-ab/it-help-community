/** Qui est dans le salon, présents d'abord. Un onglet sur téléphone ; ailleurs, les photos de l'en-tête suffisent. */
import { Link } from 'react-router-dom'
import type { Salon } from '../../types'
import { Icon } from '../Icon'
import { Avatar, RoleBadge } from '../ui'

export default function Presents({ salon }: { salon: Salon }) {
  const liste = [...salon.participants].sort((a, b) => Number(b.present) - Number(a.present))
  return (
    <ul className="min-h-0 flex-1 overflow-y-auto p-2">
      {liste.map(({ user: m, present }) => (
        <li key={m._id}>
          <Link to={`/membres/${m._id}`} className="flex min-h-14 items-center gap-3 rounded-lg px-2 active:bg-surface-2">
            <span className="flex"><Avatar user={m} enLigne={present} /></span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5"><span className="truncate font-medium">{m.prenom} {m.nom}</span><RoleBadge role={m.role} /></span>
              <span className={`meta block ${present ? '!text-ok' : ''}`}>{present ? 'Présent' : 'Absent'}{salon.hote?._id === m._id && ', a ouvert le salon'}</span>
            </span>
            <Icon name="chevron-droit" className="size-5 text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
