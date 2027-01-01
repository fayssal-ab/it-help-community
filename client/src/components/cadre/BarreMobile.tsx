import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Icon, type IconName } from '../Icon'
import { estActif } from './liens'
import { useSaisie } from './mobile'
import MenuCreer from './MenuCreer'

export default function BarreMobile({ salons }: { salons: number }) {
  const { user } = useAuth()
  const saisie = useSaisie()
  return (
    <nav aria-label="Raccourcis" className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-fond pb-[env(safe-area-inset-bottom)] md:hidden ${saisie ? 'hidden' : ''}`}>
      <div className="grid h-14 grid-cols-5">
        <Entree to="/" label="Accueil" icon="accueil" />
        <Entree to="/salons" label="Salons" icon="salon" nombre={salons} />
        <MenuCreer bas />
        <Entree to="/communautes" label="Communautés" icon="communautes" />
        {user ? <Entree to="/profil" label="Profil" icon="profil" /> : <Entree to="/connexion" label="Connexion" icon="profil" />}
      </div>
    </nav>
  )
}

function Entree({ to, label, icon, nombre = 0 }: { to: string; label: string; icon: IconName; nombre?: number }) {
  const { pathname } = useLocation()
  const actif = estActif(to, pathname)
  return (
    <Link to={to} aria-current={actif ? 'page' : undefined} className={`relative flex flex-col items-center justify-center gap-0.5 text-mini font-medium max-[374px]:text-[10px] max-[374px]:tracking-tight ${actif ? 'text-accent' : 'text-ink-2'}`}>
      {actif && <span aria-hidden="true" className="absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-accent" />}
      <span className="relative">
        <Icon name={icon} plein={actif} className="size-6" />
        {nombre > 0 && <span className="absolute -top-1 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent-plein px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-fond">{nombre}<span className="sr-only"> ouverts</span></span>}
      </span>
      {label}
    </Link>
  )
}
