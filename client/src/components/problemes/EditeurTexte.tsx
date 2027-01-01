/** Zone de texte d'une publication ou d'une réponse : mise en forme du code et aperçu fidèle au rendu final. */
import { useId, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../Icon'
import Texte from '../Texte'

interface Props {
  label: string
  value: string
  onChange: (texte: string) => void
  max: number
  lignes?: number
  placeholder?: string
  aide?: ReactNode
  error?: string
  onImages?: (images: File[]) => void
}

const OUTIL = 'inline-flex min-h-9 max-md:min-h-11 items-center gap-1.5 rounded-md px-2 text-meta font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink'
const VUE = 'min-h-9 max-md:min-h-11 rounded-md px-2.5 text-meta font-medium text-ink-2 hover:bg-surface-2 aria-pressed:bg-accent-fond aria-pressed:text-accent'

export default function EditeurTexte({ label, value, onChange, max, lignes = 6, placeholder, aide, error, onImages }: Props) {
  const id = useId()
  const zone = useRef<HTMLTextAreaElement>(null)
  const [apercu, setApercu] = useState(false)

  /** Entoure la sélection, puis la garde pour continuer à écrire. */
  function entourer(avant: string, apres: string) {
    const champ = zone.current
    if (!champ) return
    const { selectionStart: debut, selectionEnd: fin } = champ
    const suivant = value.slice(0, debut) + avant + value.slice(debut, fin) + apres + value.slice(fin)
    if (suivant.length > max) return
    onChange(suivant)
    requestAnimationFrame(() => { champ.focus(); champ.setSelectionRange(debut + avant.length, fin + avant.length) })
  }
  function bloc() {
    const debut = zone.current?.selectionStart ?? 0
    entourer(`${debut > 0 && value[debut - 1] !== '\n' ? '\n\n' : ''}\`\`\`\n`, '\n```\n')
  }

  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className={`rounded-lg border bg-fond focus-within:border-accent-plein ${error ? 'border-danger' : 'border-line-2'}`}>
        <div className="flex flex-wrap items-center gap-1 border-b border-line p-1">
          <button type="button" className={VUE} aria-pressed={!apercu} onClick={() => setApercu(false)}>Écrire</button>
          <button type="button" className={VUE} aria-pressed={apercu} onClick={() => setApercu(true)}>Aperçu</button>
          {!apercu && <span className="ml-auto flex">
            <button type="button" className={OUTIL} title="Entourer la sélection d'accents graves" onClick={() => entourer('`', '`')}><Icon name="code" className="size-4" />Commande</button>
            <button type="button" className={OUTIL} title="Insérer un bloc de code" onClick={bloc}><Icon name="terminal" className="size-4" /><span>Bloc<span className="max-sm:hidden"> de code</span></span></button>
          </span>}
        </div>
        {apercu && <div className="min-h-32 px-3 py-3" aria-label="Aperçu">{value.trim() ? <Texte>{value}</Texte> : <p className="text-muted">Rien à afficher pour l'instant.</p>}</div>}
        {/* Masquée, pas démontée : la position du curseur survit à l'aperçu */}
        <textarea ref={zone} id={id} hidden={apercu} rows={lignes} maxLength={max} value={value} placeholder={placeholder} aria-invalid={Boolean(error)}
          className="block field-sizing-content max-h-[32rem] w-full resize-y rounded-b-lg bg-transparent px-3 py-2.5 text-corps placeholder:text-muted focus:outline-none" style={{ minHeight: `${lignes * 1.5 + 1.5}rem` }}
          onChange={(e) => onChange(e.target.value)}
          onPaste={(e) => {
            const images = [...e.clipboardData.files].filter((f) => f.type.startsWith('image/'))
            if (onImages && images.length) { e.preventDefault(); onImages(images) }
          }} />
      </div>
      {error ? <span role="alert" className="erreur">{error}</span> : aide && <span className="hint">{aide}</span>}
    </div>
  )
}
