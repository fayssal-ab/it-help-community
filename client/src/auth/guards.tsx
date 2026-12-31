/** Routes protégées (Partie 1) : <RequireAuth> pour les membres, <RequireRole roles={['Admin']}> pour l'admin. */
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import type { Role } from '../types'

export function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="py-24 text-center text-muted">Chargement…</div>
  if (!user) return <Navigate to="/connexion" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}

export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth()
  if (!user || !roles.includes(user.role)) {
    return (
      <div className="carte m-4 p-6">
        <h1 className="titre-page">Accès refusé</h1>
        <p className="mt-2 text-ink-2">Cette page est réservée aux rôles : {roles.join(', ')}.</p>
      </div>
    )
  }
  return <Outlet />
}

/** Pour /connexion et /inscription : un membre déjà connecté va à la page demandée, sinon à l'accueil. */
export function GuestOnly() {
  const { user, loading } = useAuth()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  if (loading) return null
  return user ? <Navigate to={from} replace /> : <Outlet />
}
