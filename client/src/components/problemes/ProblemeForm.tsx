import { useState, type FormEvent } from 'react'
import { erreursChamps, messageErreur } from '../../api/erreurs'
import type { SaisieProbleme } from '../../api/problemes'
import ChampImages from './ChampImages'
import ChampTags from './ChampTags'
import SelectCategorie from '../categories/SelectCategorie'
import { Alert, Field } from '../ui'

const VIDE: SaisieProbleme = { titre: '', description: '', categorie: '', tags: [], systeme: '', urgent: false }

interface Props {
  initial?: SaisieProbleme
  avecImages?: boolean
  action: string
  onSubmit: (saisie: SaisieProbleme, images: File[]) => Promise<void>
  onCancel: () => void
}

export default function ProblemeForm({ initial = VIDE, avecImages = false, action, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState(initial)
  const [images, setImages] = useState<File[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function set<K extends keyof SaisieProbleme>(cle: K, valeur: SaisieProbleme[K]) {
    setForm((f) => ({ ...f, [cle]: valeur }))
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== cle)))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const manquants: Record<string, string> = {}
    if (!form.titre.trim()) manquants.titre = 'Le titre est obligatoire'
    if (!form.description.trim()) manquants.description = 'La description est obligatoire'
    setErrors(manquants)
    setError(null)
    if (Object.keys(manquants).length) return
    setBusy(true)
    try {
      await onSubmit({ ...form, titre: form.titre.trim(), description: form.description.trim(), systeme: form.systeme.trim() }, images)
    } catch (err) {
      setError(messageErreur(err))
      setErrors(erreursChamps(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-5 p-6" noValidate>
      <Field label="Titre *" error={errors.titre} hint={`${form.titre.length}/150`}>
        <input className="input" maxLength={150} value={form.titre} onChange={(e) => set('titre', e.target.value)} placeholder="Ex. : Le Wi-Fi se coupe toutes les 5 minutes" aria-invalid={Boolean(errors.titre)} />
      </Field>
      <Field label="Description *" error={errors.description} hint="Ce que vous faisiez, le message d'erreur exact, ce que vous avez déjà essayé.">
        <textarea className="input min-h-44" maxLength={10000} value={form.description} onChange={(e) => set('description', e.target.value)} aria-invalid={Boolean(errors.description)} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectCategorie value={form.categorie} onChange={(v) => set('categorie', v)} vide="Sans catégorie" error={errors.categorie} />
        <Field label="Système d'exploitation" error={errors.systeme}>
          <input className="input" maxLength={100} value={form.systeme} onChange={(e) => set('systeme', e.target.value)} placeholder="Ex. : Windows 11" aria-invalid={Boolean(errors.systeme)} />
        </Field>
      </div>
      <ChampTags tags={form.tags} onChange={(v) => set('tags', v)} />
      {avecImages && <ChampImages images={images} onChange={setImages} />}
      <label className="flex w-fit cursor-pointer items-center gap-2.5 font-medium">
        <input type="checkbox" className="size-4 accent-ink" checked={form.urgent} onChange={(e) => set('urgent', e.target.checked)} />
        Ce problème est urgent
      </label>
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-lime" disabled={busy}>{busy ? 'Envoi…' : action}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>Annuler</button>
      </div>
    </form>
  )
}
