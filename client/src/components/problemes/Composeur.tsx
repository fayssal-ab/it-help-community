/** En haut du fil : écrire tout de suite, ou choisir la nature de la publication. */
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { TYPES } from '../../utils/problemes'
import { Icon } from '../Icon'
import { Avatar } from '../ui'
import { NATURES } from './natures'

export default function Composeur() {
  const { user } = useAuth()
  return (
    <section aria-label="Publier" className="carte px-4 pt-3 pb-1 max-md:py-2">
      <div className="flex items-center gap-3">
        {user && <Avatar user={user} />}
        <Link to="/problemes/nouveau?type=PROBLEME" className="min-w-0 flex-1 truncate rounded-full bg-surface-2 px-4 py-2.5 text-corps text-ink-2 max-sm:px-3 max-sm:text-sm transition-colors hover:bg-line">
          Quel problème rencontrez-vous{user && <span className="max-md:hidden">, {user.prenom}</span>} ?
        </Link>
        <Link to="/problemes/nouveau?type=PROBLEME#images" aria-label="Publier avec une photo" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-p-menthe md:hidden"><Icon name="camera" className="size-6" /></Link>
      </div>
      {/* Sur téléphone, ces quatre choix sont derrière le « + » de la barre du bas */}
      <div className="-mx-2 mt-3 grid max-md:hidden grid-cols-4 gap-1 border-t border-line pt-1">
        {TYPES.map((t) => {
          const { icon, texte, raccourci } = NATURES[t.value]
          return (
            <Link key={t.value} to={`/problemes/nouveau?type=${t.value}`} title={t.usage} className="group flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg px-1 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 max-sm:flex-col max-sm:gap-0.5 max-sm:py-1.5 max-sm:text-note">
              <Icon name={icon} className={`size-[22px] motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-110 ${texte}`} />{raccourci}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
