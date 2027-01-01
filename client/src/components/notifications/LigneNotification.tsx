import { Link } from 'react-router-dom'
import type { NotificationMembre } from '../../types'
import { dateHeure, ilYA } from '../../utils/format'
import { Icon } from '../Icon'
import { Avatar } from '../ui'
import { lireUne } from './nonLues'
import { destination, icone, phrase } from './presentation'

interface Props { notification: NotificationMembre; lue: boolean; onOuvrir: (id: string) => void }

export default function LigneNotification({ notification: n, lue, onOuvrir }: Props) {
  const { icon, fond } = icone(n)

  function ouvrir() {
    // La page s'ouvre sans attendre ; si l'enregistrement échoue, la notification reste simplement non lue
    if (!lue) lireUne(n._id).catch(() => {})
    onOuvrir(n._id)
  }

  return (
    <Link to={destination(n)} state={{ relire: true }} onClick={ouvrir} className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-surface-2">
      <span className="relative mr-1 shrink-0">
        <Avatar user={n.acteur} taille="md" />
        <span aria-hidden="true" className={`absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center rounded-full text-fond ring-2 ring-fond transition-transform motion-safe:group-hover:scale-110 ${fond}`}>
          <Icon name={icon} className="size-3 [stroke-width:2.5]" />
        </span>
      </span>
      <span className="min-w-0 flex-1 text-sm leading-5">
        <span className="line-clamp-3 break-words text-ink-2"><b className="font-semibold text-ink">{n.acteur ? `${n.acteur.prenom} ${n.acteur.nom}` : 'Un ancien membre'}</b> {phrase(n)}</span>
        <time dateTime={n.createdAt} title={dateHeure(n.createdAt)} className={`mt-0.5 block text-meta ${lue ? 'text-muted' : 'font-medium text-accent'}`}>{ilYA(n.createdAt)}</time>
      </span>
      <span className="grid w-3 shrink-0 self-center">{!lue && <><span aria-hidden="true" className="size-2.5 rounded-full bg-accent-plein" /><span className="sr-only">Non lue</span></>}</span>
    </Link>
  )
}
