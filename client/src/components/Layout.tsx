/** Barre latérale + contenu, comme dans les maquettes (Partie 1). Ajoutez vos liens dans NAV. */
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Icon, type IconName } from './Icon'
import { Avatar, Logo, RoleBadge } from './ui'
import type { Role } from '../types'

const NAV: { to: string; label: string; icon: IconName; membre?: boolean; roles?: Role[] }[] = [
  { to: '/problemes', label: 'Fil des problèmes', icon: 'list' },
  { to: '/problemes/nouveau', label: 'Publier un problème', icon: 'plus', membre: true },
  { to: '/recherche', label: 'Recherche', icon: 'search' },
  { to: '/mes-demandes', label: 'Mes demandes', icon: 'inbox', membre: true },
  { to: '/profil', label: 'Mon profil', icon: 'user', membre: true },
  { to: '/admin', label: 'Administration', icon: 'shield', roles: ['Admin'] },
  { to: '/admin/categories', label: 'Catégories', icon: 'folder', roles: ['Admin'] },
]

export default function Layout() {
  const { user, loading, logout } = useAuth()
  const [open, setOpen] = useState(false)
  if (loading) return <div className="grid min-h-screen place-items-center text-muted">Chargement…</div>

  // Sans compte, on peut seulement consulter et rechercher
  const liens = NAV.filter((n) => (n.roles ? user && n.roles.includes(user.role) : user || !n.membre))

  const sidebar = (
    <aside className="flex h-full flex-col gap-1.5 bg-ink px-4 py-5 text-[#C9CCE0]">
      <div className="mx-1.5 mb-6"><Logo dark /></div>
      <p className="mx-2.5 mb-1.5 text-[10.5px] font-semibold tracking-[1.4px] text-[#6E7493] uppercase">Communauté</p>
      {liens.map((n) => (
        <NavLink key={n.to} to={n.to} end onClick={() => setOpen(false)}
          className={({ isActive }) => `flex items-center gap-3 rounded-[10px] px-3 py-2.5 font-medium transition ${isActive ? 'bg-ink-3 text-white [&_svg]:text-lime' : 'text-[#B9BDD6] hover:bg-ink-2 hover:text-white'}`}>
          <Icon name={n.icon} />{n.label}
        </NavLink>
      ))}
      {user ? <div className="mt-auto flex items-center gap-2.5 rounded-xl bg-ink-2 p-3">
        <Avatar user={user} />
        <div className="min-w-0 flex-1">
          <b className="block truncate text-[13px] text-white">{user.prenom} {user.nom}</b>
          <span className="flex items-center gap-1.5 text-[11.5px] text-[#8D93AF]">{user.role === 'User' ? 'Membre' : <RoleBadge role={user.role} />}</span>
        </div>
        <button onClick={logout} title="Se déconnecter" aria-label="Se déconnecter" className="rounded-lg p-1.5 text-[#8D93AF] hover:bg-ink-3 hover:text-white">
          <Icon name="logout" />
        </button>
      </div> : <Link to="/connexion" className="btn btn-lime mt-auto">Se connecter</Link>}
    </aside>
  )

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[244px_1fr]">
      <div className="sticky top-0 hidden h-screen lg:block">{sidebar}</div>
      {/* mobile */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <button className="btn px-2.5 py-2" onClick={() => setOpen(true)} aria-label="Ouvrir le menu"><Icon name="menu" /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <button className="absolute inset-0 bg-ink/50" aria-label="Fermer le menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[260px]">{sidebar}</div>
        </div>
      )}
      <main className="min-w-0 px-5 py-7 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
