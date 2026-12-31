/** Routes protégées (Partie 1) : <RequireAuth> pour les membres, <RequireRole roles={['Admin']}> pour l'admin. */
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import type { Role } from '../types'

export function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="py-24 text-center text-muted">Chargement…</div>
  if (!user) return <Navigate to="/connexion" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth()
  if (!user || !roles.includes(user.role)) {
    return (
      <div className="p-4">
        <h1 className="titre-page">Accès refusé</h1>
        <p className="mt-2 text-ink-2">Cette page est réservée aux rôles : {roles.join(', ')}.</p>
      </div>
    )
  }
  return <Outlet />
}

/** Pour /connexion et /inscription : un membre déjà connecté va directement à l'accueil. */
export function GuestOnly() {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/" replace /> : <Outlet />
}
