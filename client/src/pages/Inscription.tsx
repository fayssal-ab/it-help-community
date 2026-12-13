/** BF01 — Inscription avec choix du rôle (maquette 02). */
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../api/client'
import AuthShell from '../components/AuthShell'
import { Icon } from '../components/Icon'
import { Alert, Field, PasswordMeter } from '../components/ui'
import type { Role } from '../types'

const ROLES: { value: Role; title: string; text: string }[] = [
  { value: 'User', title: "Demander de l'aide", text: 'Je publie mes problèmes et je suis les réponses.' },
  { value: 'Helper', title: 'Devenir Helper', text: "J'aide les autres en proposant des solutions." },
]

export default function Inscription() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', password: '', confirm: '', role: 'User' as Role })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm({ ...form, [k]: e.target.value })
    if (errors[k]) setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== k)))
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.prenom.trim()) e.prenom = 'Obligatoire'
    if (!form.nom.trim()) e.nom = 'Obligatoire'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'E-mail invalide'
    if (form.password.length < 8 || !/[a-zA-Z]/.test(form.password) || !/\d/.test(form.password)) e.password = '8 caractères minimum, avec au moins une lettre et un chiffre'
    if (form.confirm !== form.password) e.confirm = 'Les mots de passe ne correspondent pas'
    return e
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    setError(null)
    if (Object.keys(e).length) return
    setBusy(true)
    try {
      const { confirm, ...data } = form
      void confirm
      await register(data)
      navigate('/problemes', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        setErrors(Object.fromEntries(Object.entries(err.details).map(([k, v]) => [k, String(v)])))
      } else setError('Une erreur est survenue')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Créer un compte" subtitle={<>Déjà membre ? <Link to="/connexion" className="font-semibold text-text underline decoration-lime decoration-2 underline-offset-4">Se connecter</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prénom" error={errors.prenom}><input className="input" autoComplete="given-name" value={form.prenom} onChange={set('prenom')} aria-invalid={Boolean(errors.prenom)} /></Field>
          <Field label="Nom" error={errors.nom}><input className="input" autoComplete="family-name" value={form.nom} onChange={set('nom')} aria-invalid={Boolean(errors.nom)} /></Field>
        </div>
        <Field label="Adresse e-mail" error={errors.email}>
          <input className="input" type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="vous@exemple.com" aria-invalid={Boolean(errors.email)} />
        </Field>
        <Field label="Mot de passe" error={errors.password}>
          <input className="input" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} aria-invalid={Boolean(errors.password)} />
          <PasswordMeter password={form.password} />
        </Field>
        <Field label="Confirmer le mot de passe" error={errors.confirm}>
          <input className="input" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} aria-invalid={Boolean(errors.confirm)} />
        </Field>
        <fieldset>
          <legend className="label">Je veux surtout…</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((r) => (
              <label key={r.value} className={`cursor-pointer rounded-xl border p-3.5 transition ${form.role === r.value ? 'border-ink ring-4 ring-lime/45' : 'border-line bg-white hover:border-muted-2'}`}>
                <input type="radio" name="role" value={r.value} checked={form.role === r.value} onChange={set('role')} className="sr-only" />
                <span className="flex items-center gap-1.5 font-bold">{form.role === r.value && <Icon name="check" className="size-4 text-lime-dark" />}{r.title}</span>
                <span className="mt-1 block text-xs text-muted">{r.text}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button className="btn btn-lime w-full py-3" disabled={busy}>{busy ? 'Création…' : 'Créer mon compte'}</button>
      </form>
    </AuthShell>
  )
}
