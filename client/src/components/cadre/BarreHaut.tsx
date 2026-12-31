import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { compter } from '../../utils/format'
import { Icon } from '../Icon'
import Cloche from '../notifications/Cloche'
import RechercheRapide from '../RechercheRapide'
import { Symbole } from '../ui'
import { MenuAffichage } from './Affichage'
import { estActif, LIENS } from './liens'
import MenuCompte from './MenuCompte'
import MenuCreer from './MenuCreer'
import { pleinEcran, useRetrait } from './mobile'

interface Props { salons: number; onMenu: () => void; onRaccourcis: () => void }

export default function BarreHaut({ salons, onMenu, onRaccourcis }: Props) {
  const { user } = useAuth()
  const { pathname, key } = useLocation()
  // Une recherche ouverte (data-recherche) ramène la barre : son écran est placé dedans
  const retrait = useRetrait(key)
  return (
    <header className={`fixed inset-x-0 top-0 z-40 grid h-[calc(3.5rem+env(safe-area-inset-top))] grid-cols-[1fr_auto] items-center gap-2 bg-fond px-2 pt-[env(safe-area-inset-top)] shadow-carte sm:px-4 md:h-14 md:grid-cols-[1fr_auto_1fr] md:pt-0 max-md:motion-safe:transition-[translate] max-md:motion-safe:duration-200 ${pleinEcran(pathname) ? 'max-md:hidden' : ''} ${retrait ? 'max-md:not-has-[:focus-visible]:not-has-[[data-recherche]]:-translate-y-full' : ''}`}>
      <div className="flex min-w-0 items-center gap-1 md:gap-2">
        <button type="button" className="geste size-10 shrink-0 justify-center lg:hidden" aria-label="Ouvrir le menu" onClick={onMenu}><Icon name="menu" className="size-6" /></button>
        <Link to="/" aria-label="IT Help Community, accueil" className="shrink-0 rounded-lg transition-[scale] duration-150 active:scale-95"><Symbole className="size-10" /></Link>
        <RechercheRapide />
      </div>
      <Onglets salons={salons} />
      <div className="flex items-center justify-end gap-2">
        {user ? (
          <>
            <div className="max-md:hidden"><MenuCreer /></div>
            <Cloche />
            <MenuCompte user={user} onRaccourcis={onRaccourcis} />
          </>
        ) : (
          <><MenuAffichage /><Link to="/inscription" className="btn max-xl:hidden">Créer un compte</Link><Link to="/connexion" className="btn btn-plein">Se connecter</Link></>
        )}
      </div>
    </header>
  )
}

function Onglets({ salons }: { salons: number }) {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Onglets" className="hidden h-14 md:flex">
      {LIENS.filter((l) => l.onglet).map((l) => {
        const actif = estActif(l.to, pathname)
        const pastille = l.to === '/salons' && salons > 0
        return (
          <Link key={l.to} to={l.to} aria-current={actif ? 'page' : undefined} aria-label={pastille ? `${l.label}, ${compter(salons, 'ouvert')}` : l.label}
            className={`group relative grid w-16 place-items-center lg:w-20 xl:w-[6.5rem] ${actif ? 'text-accent' : 'text-ink-2'}`}>
            <span className={`grid h-12 w-full place-items-center rounded-lg transition-colors duration-150 ${actif ? '' : 'group-hover:bg-surface-2'}`}>
              <span className="relative">
                <Icon name={l.icon} plein={actif} className="size-[26px]" />
                {pastille && <span className="absolute -top-1.5 -right-2.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent-plein px-1 text-mini font-semibold text-white tabular-nums ring-2 ring-fond">{salons}</span>}
              </span>
            </span>
            {actif && <span aria-hidden="true" className="absolute inset-x-1 bottom-0 h-[3px] rounded-t-full bg-accent" />}
            <span aria-hidden="true" className="pointer-events-none absolute top-full mt-1.5 rounded-lg bg-ink px-2.5 py-1.5 text-meta font-medium whitespace-nowrap text-fond opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-hover:delay-300 group-focus-visible:opacity-100">{l.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
