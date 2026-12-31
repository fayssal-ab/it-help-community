/** BF02 — Consultation et modification du profil (maquette 09). */
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { api, ApiError } from '../api/client'
import PhotoProfil from '../components/membres/PhotoProfil'
import ProfilMembre from '../components/membres/ProfilMembre'
import { Icon } from '../components/Icon'
import { Alert, Field, PasswordMeter } from '../components/ui'
import { useTitre } from '../hooks/useTitre'
import type { Utilisateur } from '../types'

export default function Profil() {
  const { user, setUser } = useAuth()
  useTitre('Mon profil')
  if (!user) return null
  return (
    <ProfilMembre user={user} action={<Link to="?onglet=modifier" className="btn"><Icon name="crayon" className="size-4" />Modifier le profil</Link>}
      edition={
        <div className="grid items-start gap-4 max-md:gap-2 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <InfosForm user={user} onSaved={setUser} />
          <div className="space-y-4 max-md:space-y-2"><PhotoProfil /><PasswordForm /></div>
        </div>
      } />
  )
}

const liste = (texte: string) => texte.split(',').map((s) => s.trim()).filter(Boolean)

function InfosForm({ user, onSaved }: { user: Utilisateur; onSaved: (u: Utilisateur) => void }) {
  const [form, setForm] = useState({ prenom: user.prenom, nom: user.nom, bio: user.bio, specialites: user.specialites.join(', '), interets: user.interets.join(', ') })
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      const { user: u } = await api.patch<{ user: Utilisateur }>('/utilisateurs/moi', {
        prenom: form.prenom, nom: form.nom, bio: form.bio,
        specialites: liste(form.specialites), interets: liste(form.interets),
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
    <form onSubmit={submit} className="carte space-y-5 p-4 sm:p-5">
      <h2 className="titre-section">Modifier mes informations</h2>
      {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Prénom"><input className="input" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required /></Field>
        <Field label="Nom"><input className="input" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required /></Field>
      </div>
      <Field label="Bio" hint={`${form.bio.length}/500`}>
        <textarea className="input min-h-28" maxLength={500} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Quelques mots sur vous, votre domaine…" />
      </Field>
      <Field label="Spécialités" hint="Ce que vous savez dépanner, séparé par des virgules, ex. : Réseau, Windows, Linux">
        <input className="input" value={form.specialites} onChange={(e) => setForm({ ...form, specialites: e.target.value })} />
      </Field>
      <Field label="Technologies suivies" hint="Elles composent votre fil « Pour vous », ex. : docker, dns, react">
        <input className="input" value={form.interets} onChange={(e) => setForm({ ...form, interets: e.target.value })} />
      </Field>
      <div><button className="btn btn-plein" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button></div>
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
    <form onSubmit={submit} className="carte space-y-5 p-4 sm:p-5">
      <h2 className="titre-section">Changer de mot de passe</h2>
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
