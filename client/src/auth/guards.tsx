/** Routes protégées (Partie 1) : <RequireAuth> pour les membres, <RequireRole roles={['Admin']}> pour l'admin. */
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import type { Role } from '../types'

export function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="grid min-h-screen place-items-center text-muted">Chargement…</div>
  if (!user) return <Navigate to="/connexion" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth()
  if (!user || !roles.includes(user.role)) {
    return (
      <div className="card mx-auto mt-10 max-w-md p-8 text-center">
        <p className="text-lg font-bold">Accès refusé</p>
        <p className="mt-2 text-muted">Cette page est réservée aux rôles : {roles.join(', ')}.</p>
      </div>
    )
  }
  return <Outlet />
}

/** Pour /connexion et /inscription : un membre déjà connecté va directement au fil. */
export function GuestOnly() {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/problemes" replace /> : <Outlet />
}
