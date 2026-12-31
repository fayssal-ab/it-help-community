import { useId, useState, type FormEvent } from 'react'
import { erreursChamps, messageErreur } from '../../api/erreurs'

interface Props {
  label: string
  action: string
  max: number
  lignes?: number
  initial?: string
  placeholder?: string
  /** Une ligne, le bouton à côté : commentaires. Sinon le libellé et l'aide sont affichés. */
  compact?: boolean
  onSubmit: (contenu: string) => Promise<void>
  onCancel?: () => void
}

/** Une zone de texte et son bouton : réponses et commentaires (Partie 3). */
export default function FormulaireTexte({ label, action, max, lignes = 3, initial = '', placeholder, compact = false, onSubmit, onCancel }: Props) {
  const id = useId()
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
    <form onSubmit={envoyer} noValidate className={compact ? 'flex flex-wrap items-end gap-2' : 'space-y-3'}>
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className={compact ? 'sr-only' : 'label'}>{label}</label>
        <textarea id={id} className={`input block ${compact ? 'field-sizing-content max-h-60 min-h-9 resize-none py-1.5' : 'resize-y'}`} rows={compact ? 1 : lignes} maxLength={max} placeholder={placeholder} aria-invalid={Boolean(error)}
          value={contenu} onChange={(e) => setContenu(e.target.value)} />
        {error ? <span role="alert" className="erreur">{error}</span>
          : !compact && lignes > 3 && <span className="hint">Entourez une commande de `accents graves`, et un bloc de code de ```langage et ``` sur des lignes séparées.</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={`btn ${compact ? '' : 'btn-plein'}`} disabled={busy}>{busy ? 'Envoi…' : action}</button>
        {onCancel && <button type="button" className="btn" onClick={onCancel} disabled={busy}>Annuler</button>}
      </div>
    </form>
  )
}
