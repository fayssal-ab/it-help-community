import { useId, useState, type FormEvent } from 'react'
import { erreursChamps, messageErreur } from '../../api/erreurs'
import { Icon } from '../Icon'

/** Un champ qui grandit avec le texte. Ctrl + Entrée envoie, Entrée va à la ligne : on colle souvent du code. */
export default function SaisieCommentaire({ focus, onSubmit }: { focus?: boolean; onSubmit: (contenu: string) => Promise<void> }) {
  const id = useId()
  const [contenu, setContenu] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const vide = !contenu.trim()

  async function envoyer(e?: FormEvent) {
    e?.preventDefault()
    if (busy || vide) return
    setBusy(true)
    setError(undefined)
    try {
      await onSubmit(contenu.trim())
      setContenu('')
    } catch (err) {
      setError(erreursChamps(err).contenu ?? messageErreur(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={envoyer} noValidate className="min-w-0 flex-1">
      <div className="flex items-end rounded-[20px] bg-surface-2 focus-within:outline-2 focus-within:outline-accent-plein">
        <label htmlFor={id} className="sr-only">Votre commentaire</label>
        <textarea id={id} rows={1} maxLength={2000} autoFocus={focus} placeholder="Ajouter un commentaire" value={contenu} aria-invalid={Boolean(error)} onChange={(e) => setContenu(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void envoyer() } }}
          className="field-sizing-content max-h-60 min-h-10 max-md:min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 pr-1 pl-4 text-sm leading-5 placeholder:text-ink-2 focus:outline-none" />
        <button type="submit" aria-label="Commenter" title="Commenter (Ctrl + Entrée)" disabled={busy || vide} className="grid size-10 max-md:size-11 shrink-0 place-items-center rounded-full text-accent transition-colors hover:bg-line disabled:text-muted disabled:hover:bg-transparent"><Icon name="envoyer" className="size-5" /></button>
      </div>
      {error && <span role="alert" className="erreur">{error}</span>}
    </form>
  )
}
