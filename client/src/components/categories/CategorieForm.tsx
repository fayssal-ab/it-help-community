import { useState, type FormEvent } from 'react'
import type { SaisieCategorie } from '../../api/categories'
import { erreursChamps, messageErreur } from '../../api/erreurs'
import { Alert, Field } from '../ui'

interface Props {
  initial?: SaisieCategorie
  action: string
  onSubmit: (saisie: SaisieCategorie) => Promise<void>
  onCancel?: () => void
}

export default function CategorieForm({ initial, action, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<SaisieCategorie>({ libelle: initial?.libelle ?? '', description: initial?.description ?? '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setErrors({})
    const saisie = { libelle: form.libelle.trim(), description: form.description.trim() }
    if (!saisie.libelle) {
      setErrors({ libelle: 'Le libellé est obligatoire' })
      return
    }
    setBusy(true)
    try {
      await onSubmit(saisie)
      if (!initial) setForm({ libelle: '', description: '' })
    } catch (err) {
      setError(messageErreur(err))
      setErrors(erreursChamps(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {error && <Alert>{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
        <Field label="Libellé *" error={errors.libelle}>
          <input className="input" maxLength={60} value={form.libelle} onChange={(e) => setForm({ ...form, libelle: e.target.value })} aria-invalid={Boolean(errors.libelle)} />
        </Field>
        <Field label="Description" error={errors.description}>
          <input className="input" maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} aria-invalid={Boolean(errors.description)} />
        </Field>
      </div>
      <div className="flex gap-2">
        <button className="btn btn-ink" disabled={busy}>{busy ? 'Enregistrement…' : action}</button>
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>Annuler</button>}
      </div>
    </form>
  )
}
