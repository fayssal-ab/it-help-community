/**
 * État de connexion partagé par toute l'application (Partie 1).
 * Dans un composant : const { user, logout } = useAuth()
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, setUnauthorizedHandler, tokenStore } from '../api/client'
import type { Role, Utilisateur } from '../types'

interface Inscription { prenom: string; nom: string; email: string; password: string; role: Role }
interface AuthValue {
  user: Utilisateur | null
  loading: boolean
  login: (email: string, password: string) => Promise<Utilisateur>
  register: (data: Inscription) => Promise<Utilisateur>
  logout: () => void
  setUser: (u: Utilisateur) => void
}

const AuthContext = createContext<AuthValue | null>(null)
type AuthResponse = { token: string; user: Utilisateur }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Utilisateur | null>(null)
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()))

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    if (!tokenStore.get()) return
    api.get<{ user: Utilisateur }>('/auth/moi')
      .then(({ user }) => setUser(user))
      .catch(() => logout())
      .finally(() => setLoading(false))
  }, [logout])

  const value = useMemo<AuthValue>(() => {
    const save = ({ token, user }: AuthResponse) => {
      tokenStore.set(token)
      setUser(user)
      return user
    }
    return {
      user,
      loading,
      logout,
      setUser,
      login: async (email, password) => save(await api.post<AuthResponse>('/auth/connexion', { email, password })),
      register: async (data) => save(await api.post<AuthResponse>('/auth/inscription', data)),
    }
  }, [user, loading, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>')
  return ctx
}
