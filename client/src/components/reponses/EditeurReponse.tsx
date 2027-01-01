import { useState, type FormEvent } from 'react'
import { erreursChamps, messageErreur } from '../../api/erreurs'
import EditeurTexte from '../problemes/EditeurTexte'

interface Props { label: string; action: string; initial?: string; placeholder?: string; onSubmit: (contenu: string) => Promise<void>; onCancel?: () => void }

/** Écrire ou modifier une réponse, avec l'aperçu. */
export default function EditeurReponse({ label, action, initial = '', placeholder, onSubmit, onCancel }: Props) {
  const [contenu, setContenu] = useState(initial)
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function envoyer(e?: FormEvent) {
    e?.preventDefault()
    if (busy) return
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
    <form noValidate className="space-y-3" onSubmit={envoyer} onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void envoyer() } }}>
      <EditeurTexte label={label} value={contenu} onChange={(v) => { setContenu(v); setError(undefined) }} max={10000} placeholder={placeholder} error={error} />
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && <button type="button" className="btn" onClick={onCancel} disabled={busy}>Annuler</button>}
        <button type="submit" className="btn btn-plein" disabled={busy}>{busy ? 'Envoi…' : action}</button>
      </div>
    </form>
  )
}
