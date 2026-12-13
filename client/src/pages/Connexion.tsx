/** BF01 — Connexion (maquette 03). */
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../api/client'
import AuthShell from '../components/AuthShell'
import { Alert, Field } from '../components/ui'

export default function Connexion() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/problemes'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        const left = err.details.remainingAttempts
        setError(typeof left === 'number' ? `${err.message}. Il vous reste ${left} tentative${left > 1 ? 's' : ''} avant un blocage temporaire.` : err.message)
      } else setError('Une erreur est survenue')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Bon retour 👋" subtitle={<>Pas encore de compte ? <Link to="/inscription" className="font-semibold text-text underline decoration-lime decoration-2 underline-offset-4">Créer un compte</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <Field label="Adresse e-mail">
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" aria-invalid={Boolean(error)} />
        </Field>
        <Field label="Mot de passe">
          <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" aria-invalid={Boolean(error)} />
        </Field>
        <button className="btn btn-ink w-full py-3" disabled={busy || !email || !password}>{busy ? 'Connexion…' : 'Se connecter'}</button>
      </form>
    </AuthShell>
  )
}
