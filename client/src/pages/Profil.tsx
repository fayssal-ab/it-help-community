/** BF02 — Consultation et modification du profil (maquette 09). */
import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'
import { api, ApiError } from '../api/client'
import { Alert, Avatar, Field, PasswordMeter, RoleBadge } from '../components/ui'
import type { Utilisateur } from '../types'

export default function Profil() {
  const { user, setUser } = useAuth()
  if (!user) return null
  const depuis = new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="card flex flex-wrap items-center gap-5 p-6">
        <Avatar user={user} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[26px] font-extrabold tracking-tight">{user.prenom} {user.nom}</h1>
            <RoleBadge role={user.role} />
          </div>
          <p className="text-muted">{user.email} · membre depuis {depuis}</p>
          {user.specialites.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{user.specialites.map((s) => <span key={s} className="tag">{s}</span>)}</div>}
        </div>
        {user.role !== 'User' && (
          <div className="rounded-xl bg-paper px-5 py-3 text-center">
            <b className="block text-2xl">{user.nbreReponses}</b><span className="text-xs text-muted">réponses</span>
          </div>
        )}
      </header>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <InfosForm user={user} onSaved={setUser} />
        <PasswordForm />
      </div>
    </div>
  )
}

function InfosForm({ user, onSaved }: { user: Utilisateur; onSaved: (u: Utilisateur) => void }) {
  const [form, setForm] = useState({ prenom: user.prenom, nom: user.nom, bio: user.bio, specialites: user.specialites.join(', ') })
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      const { user: u } = await api.patch<{ user: Utilisateur }>('/utilisateurs/moi', {
        prenom: form.prenom, nom: form.nom, bio: form.bio,
        specialites: form.specialites.split(',').map((s) => s.trim()).filter(Boolean),
      })
      onSaved(u)
      setMsg({ tone: 'success', text: 'Profil enregistré' })
    } catch (err) {
      setMsg({ tone: 'error', text: err instanceof ApiError ? err.message : 'Erreur' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <h2 className="text-[17px] font-bold">Informations</h2>
      {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Prénom"><input className="input" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required /></Field>
        <Field label="Nom"><input className="input" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required /></Field>
      </div>
      <Field label="Bio" hint={`${form.bio.length}/500`}>
        <textarea className="input min-h-24" maxLength={500} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Quelques mots sur vous, votre domaine…" />
      </Field>
      <Field label="Spécialités" hint="Séparées par des virgules, ex. : Réseau, Windows, Linux">
        <input className="input" value={form.specialites} onChange={(e) => setForm({ ...form, specialites: e.target.value })} />
      </Field>
      <button className="btn btn-ink" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
    </form>
  )
}

function PasswordForm() {
  const [form, setForm] = useState({ ancien: '', nouveau: '' })
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      await api.patch('/utilisateurs/moi/mot-de-passe', form)
      setForm({ ancien: '', nouveau: '' })
      setMsg({ tone: 'success', text: 'Mot de passe modifié' })
    } catch (err) {
      setMsg({ tone: 'error', text: err instanceof ApiError ? err.message : 'Erreur' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-4 self-start p-6">
      <h2 className="text-[17px] font-bold">Sécurité</h2>
      {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}
      <Field label="Mot de passe actuel">
        <input className="input" type="password" autoComplete="current-password" value={form.ancien} onChange={(e) => setForm({ ...form, ancien: e.target.value })} />
      </Field>
      <Field label="Nouveau mot de passe">
        <input className="input" type="password" autoComplete="new-password" value={form.nouveau} onChange={(e) => setForm({ ...form, nouveau: e.target.value })} />
        <PasswordMeter password={form.nouveau} />
      </Field>
      <button className="btn" disabled={busy || !form.ancien || !form.nouveau}>{busy ? '…' : 'Changer le mot de passe'}</button>
    </form>
  )
}
