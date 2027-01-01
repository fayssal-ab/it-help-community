import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Icon } from '../Icon'
import { CREER } from './liens'
import MenuDeroulant from './MenuDeroulant'

/** `bas` : bouton central de la barre mobile, dont le menu s'ouvre vers le haut. */
export default function MenuCreer({ bas = false }: { bas?: boolean }) {
  const { user } = useAuth()
  return (
    <MenuDeroulant label="Publier" classe={bas ? 'grid place-items-center' : ''}
      classeBouton={bas ? 'group grid h-11 w-14 place-items-center rounded-xl bg-accent-plein text-white transition-[scale] duration-150 active:scale-95' : 'rond group'}
      classePanneau={bas ? 'bottom-full left-1/2 mb-3 w-72 -translate-x-1/2' : 'top-full right-0 mt-3 w-80'}
      bouton={<Icon name="plus" className="size-6 transition-transform duration-200 group-aria-expanded:rotate-45" />}>
      <p className="titre-carte px-2 pt-1 pb-2">Publier</p>
      {CREER.map((c) => {
        const to = `/problemes/nouveau?type=${c.type}`
        return (
          // Un visiteur retrouve la nature choisie après sa connexion
          <Link key={c.type} to={user ? to : '/connexion'} state={user ? undefined : { from: to }} className="menu-ligne !min-h-14">
            <span className={`grid size-10 shrink-0 place-items-center rounded-full ${c.teinte}`}><Icon name={c.icon} className="size-5" /></span>
            <span><span className="block leading-5">{c.label}</span><span className="meta block font-normal">{c.texte}</span></span>
          </Link>
        )
      })}
    </MenuDeroulant>
  )
}
