import { useState, type FormEvent } from 'react'
import { erreursChamps, messageErreur } from '../../api/erreurs'
import { Field } from '../ui'

interface Props {
  label: string
  action: string
  max: number
  lignes?: number
  initial?: string
  placeholder?: string
  onSubmit: (contenu: string) => Promise<void>
  onCancel?: () => void
}

/** Une zone de texte et son bouton : réponses et commentaires (Partie 3). */
export default function FormulaireTexte({ label, action, max, lignes = 3, initial = '', placeholder, onSubmit, onCancel }: Props) {
  const [contenu, setContenu] = useState(initial)
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function envoyer(e: FormEvent) {
    e.preventDefault()
    const texte = contenu.trim()
    if (!texte) return setError('Écrivez un message avant d’envoyer')
    setBusy(true)
    setError(undefined)
    try {
      await onSubmit(texte)
      setContenu('')
    } catch (err) {
      setError(erreursChamps(err).contenu ?? messageErreur(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={envoyer} className="space-y-3" noValidate>
      <Field label={label} error={error}>
        <textarea className="input resize-y" rows={lignes} maxLength={max} placeholder={placeholder} aria-invalid={Boolean(error)}
          value={contenu} onChange={(e) => setContenu(e.target.value)} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-ink" disabled={busy}>{busy ? 'Envoi…' : action}</button>
        {onCancel && <button type="button" className="btn" onClick={onCancel} disabled={busy}>Annuler</button>}
      </div>
    </form>
  )
}
