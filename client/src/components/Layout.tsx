/** Cadre de l'application : navigation à gauche, page au centre. Ajoutez vos liens dans NAV. */
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { CHEMIN_SALONS } from '../api/salons'
import { CHEMIN_COMMUNAUTES } from '../api/social'
import { useAuth } from '../auth/AuthContext'
import { useApi } from '../hooks/useApi'
import { useTheme, type Theme } from '../hooks/useTheme'
import type { Communaute, Role, Salon } from '../types'
import { Icon, type IconName } from './Icon'
import RechercheRapide from './RechercheRapide'
import { Avatar, Logo } from './ui'

const NAV: { to: string; label: string; icon: IconName; membre?: boolean; roles?: Role[] }[] = [
  { to: '/', label: 'Accueil', icon: 'accueil' },
  { to: '/salons', label: "Salons d'aide", icon: 'salon' },
  { to: '/communautes', label: 'Communautés', icon: 'communautes' },
  { to: '/technologies', label: 'Technologies', icon: 'index' },
  { to: '/sans-reponse', label: 'Sans réponse', icon: 'attente' },
  { to: '/signets', label: 'Signets', icon: 'signet', membre: true },
  { to: '/mes-demandes', label: 'Mes publications', icon: 'liste', membre: true },
  { to: '/admin', label: 'Administration', icon: 'bouclier', roles: ['Admin'] },
  { to: '/admin/categories', label: 'Catégories', icon: 'dossier', roles: ['Admin'] },
]
const THEMES: { value: Theme; label: string; icon: IconName }[] = [
  { value: 'clair', label: 'Clair', icon: 'soleil' }, { value: 'sombre', label: 'Sombre', icon: 'lune' }, { value: 'auto', label: 'Comme le système', icon: 'ecran' },
]

export default function Layout() {
  const { loading } = useAuth()
  const { pathname, search } = useLocation()
  // Le menu mobile appartient à la page où il a été ouvert : changer de page le ferme
  const [menuSur, setMenuSur] = useState<string | null>(null)
  const [recherche, setRecherche] = useState(false)
  const lecture = new URLSearchParams(search).get('lecture') === '1'

  useEffect(() => {
    const raccourci = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setRecherche(true) }
    }
    window.addEventListener('keydown', raccourci)
    return () => window.removeEventListener('keydown', raccourci)
  }, [])

  if (loading) return <p role="status" className="grid min-h-screen place-items-center text-muted">Chargement…</p>
  if (lecture) return <main id="contenu" className="px-5 py-8"><Outlet /></main>

  const ouvert = menuSur === pathname
  return (
    <div className="mx-auto max-w-[80rem] md:grid md:grid-cols-[4rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a href="#contenu" className="btn btn-plein sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30">Aller au contenu</a>
      <div className="sticky top-0 hidden h-screen border-r border-line md:block"><Navigation onRecherche={() => setRecherche(true)} compacte /></div>

      <header className="sticky top-0 z-10 flex h-14 items-center gap-1 border-b border-line bg-fond px-4 md:hidden">
        <Logo />
        <button type="button" className="geste ml-auto size-10 justify-center" aria-label="Rechercher" onClick={() => setRecherche(true)}><Icon name="recherche" /></button>
        <button type="button" className="geste size-10 justify-center" aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={ouvert} onClick={() => setMenuSur(ouvert ? null : pathname)}><Icon name={ouvert ? 'x' : 'menu'} /></button>
      </header>
      {ouvert && <div className="fixed inset-x-0 top-14 bottom-0 z-20 overflow-y-auto bg-fond md:hidden"><Navigation onRecherche={() => { setMenuSur(null); setRecherche(true) }} /></div>}

      <main id="contenu" tabIndex={-1} className="min-w-0 pb-16 outline-none md:pb-0"><Outlet /></main>
      <BarreMobile />
      {recherche && <RechercheRapide onClose={() => setRecherche(false)} />}
    </div>
  )
}

/** `compacte` : seulement les icônes entre 768 et 1024 px. */
function Navigation({ onRecherche, compacte = false }: { onRecherche: () => void; compacte?: boolean }) {
  const { user, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const salons = useApi<{ salons: Salon[] }>(CHEMIN_SALONS, 60_000).data?.salons.length ?? 0
  const communautes = useApi<{ communautes: Communaute[] }>(CHEMIN_COMMUNAUTES).data?.communautes.filter((c) => user?.communautes.includes(c._id)) ?? []
  const liens = NAV.filter((n) => (n.roles ? user && n.roles.includes(user.role) : user || !n.membre))
  const texte = compacte ? 'hidden lg:inline' : ''
  const lien = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-9 items-center gap-3 rounded-md px-3 text-sm transition-colors hover:bg-surface-2 ${compacte ? 'max-lg:justify-center max-lg:px-0' : ''} ${isActive ? 'bg-surface-2 font-semibold' : 'text-ink-2'}`

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto px-3 py-4">
      {compacte && <><div className="px-2 max-lg:hidden"><Logo /></div><Link to="/" aria-label="IT Help Community" className="mx-auto lg:hidden"><img src="/favicon.svg" alt="" className="size-7" /></Link></>}
      <button type="button" onClick={onRecherche} aria-label="Rechercher" className={`flex min-h-9 items-center gap-2.5 rounded-md border border-line px-3 text-sm text-muted hover:border-line-2 ${compacte ? 'max-lg:justify-center max-lg:px-0' : ''}`}>
        <Icon name="recherche" className="size-4" /><span className={texte}>Rechercher</span><kbd className={`ml-auto font-sans text-xs ${compacte ? 'max-lg:hidden' : 'hidden'}`}>Ctrl K</kbd>
      </button>
      <nav aria-label="Navigation principale" className="space-y-0.5">
        {liens.map((n) => (
          <NavLink key={n.to} to={n.to} end className={lien} title={compacte ? n.label : undefined}>
            <Icon name={n.icon} /><span className={compacte ? 'max-lg:sr-only' : ''}>{n.label}</span>
            {n.to === '/salons' && salons > 0 && <span className={`ml-auto text-xs font-normal text-muted ${texte}`}>{salons}<span className="sr-only"> ouverts</span></span>}
          </NavLink>
        ))}
      </nav>
      <Link to="/problemes/nouveau" aria-label="Publier" className={`btn btn-plein ${compacte ? 'max-lg:px-0' : ''}`}><Icon name="plus" className="size-4" /><span className={texte}>Publier</span></Link>
      {communautes.length > 0 && (
        <nav aria-label="Vos communautés" className={compacte ? 'max-lg:hidden' : ''}>
          <p className="px-3 pb-1 text-xs font-medium text-muted">Vos communautés</p>
          {communautes.map((c) => <NavLink key={c._id} to={`/communautes/${c._id}`} className={(e) => `${lien(e)} min-h-8`}><span className="truncate">{c.libelle}</span>{c.cetteSemaine > 0 && <span className="ml-auto text-xs font-normal text-muted" title="Publications cette semaine">{c.cetteSemaine}</span>}</NavLink>)}
        </nav>
      )}
      <div className="mt-auto space-y-3 pt-2">
        <div role="group" aria-label="Thème" className={`flex rounded-md border border-line p-0.5 ${compacte ? 'max-lg:hidden' : ''}`}>
          {THEMES.map((t) => <button key={t.value} type="button" aria-label={t.label} title={t.label} aria-pressed={theme === t.value} onClick={() => setTheme(t.value)} className={`grid h-7 flex-1 place-items-center rounded ${theme === t.value ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink'}`}><Icon name={t.icon} className="size-4" /></button>)}
        </div>
        {user ? (
          <div className={`flex items-center gap-2.5 ${compacte ? 'max-lg:flex-col' : ''}`}>
            <Link to="/profil" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md hover:underline" aria-label="Mon profil">
              <Avatar user={user} taille="md" />
              <span className={`min-w-0 ${compacte ? 'max-lg:hidden' : ''}`}><span className="block truncate text-sm font-medium">{user.prenom} {user.nom}</span><span className="block text-xs text-muted">{user.role === 'User' ? 'Membre' : user.role}</span></span>
            </Link>
            <button type="button" onClick={logout} aria-label="Se déconnecter" title="Se déconnecter" className="geste size-9 justify-center"><Icon name="sortie" /></button>
          </div>
        ) : (
          <div className={`grid gap-2 ${compacte ? 'max-lg:hidden' : ''}`}><Link to="/connexion" className="btn">Se connecter</Link><Link to="/inscription" className="btn">Créer un compte</Link></div>
        )}
      </div>
    </div>
  )
}

function BarreMobile() {
  const { user } = useAuth()
  const liens: { to: string; label: string; icon: IconName }[] = [
    { to: '/', label: 'Accueil', icon: 'accueil' }, { to: '/salons', label: 'Salons', icon: 'salon' }, { to: '/problemes/nouveau', label: 'Publier', icon: 'plus' },
    { to: '/communautes', label: 'Groupes', icon: 'communautes' }, user ? { to: '/profil', label: 'Profil', icon: 'profil' } : { to: '/connexion', label: 'Connexion', icon: 'profil' },
  ]
  return (
    <nav aria-label="Raccourcis" className="fixed inset-x-0 bottom-0 z-10 grid h-14 grid-cols-5 border-t border-line bg-fond md:hidden">
      {liens.map((l) => <NavLink key={l.to} to={l.to} end className={({ isActive }) => `flex flex-col items-center justify-center gap-0.5 text-[11px] ${isActive ? 'text-accent' : 'text-muted'}`}><Icon name={l.icon} className="size-5" />{l.label}</NavLink>)}
    </nav>
  )
}
