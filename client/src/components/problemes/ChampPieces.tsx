import { useState, type ChangeEvent } from 'react'
import { taille } from '../../utils/format'
import { Icon } from '../Icon'

const MAX = 3
const MAX_OCTETS = 5 * 1024 * 1024
// Mêmes extensions que server/src/middleware/upload.js
const EXTENSIONS = ['.txt', '.log', '.md', '.json', '.csv', '.yml', '.yaml', '.conf', '.ini', '.pdf', '.zip']

export default function ChampPieces({ pieces, onChange }: { pieces: File[]; onChange: (pieces: File[]) => void }) {
  const [erreurs, setErreurs] = useState<string[]>([])

  function choisir(e: ChangeEvent<HTMLInputElement>) {
    const refus: string[] = []
    const valides = [...(e.target.files ?? [])].filter((f) => {
      if (!EXTENSIONS.some((x) => f.name.toLowerCase().endsWith(x))) refus.push(`${f.name} : ce type de fichier n'est pas accepté.`)
      else if (f.size > MAX_OCTETS) refus.push(`${f.name} : le fichier dépasse 5 Mo.`)
      else return true
      return false
    })
    const total = [...pieces, ...valides]
    if (total.length > MAX) refus.push(`${MAX} fichiers maximum : seuls les premiers ont été gardés.`)
    onChange(total.slice(0, MAX))
    setErreurs(refus)
    e.target.value = ''
  }

  return (
    <div className="champ">
      <span className="label">Fichiers ({pieces.length}/{MAX})</span>
      <ul className="space-y-1.5">
        {pieces.map((f, i) => (
          <li key={i} className="flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm">
            <Icon name="fichier" className="size-4 text-muted" /><span className="truncate">{f.name}</span><span className="meta whitespace-nowrap">{taille(f.size)}</span>
            <button type="button" className="action ml-auto" aria-label={`Retirer ${f.name}`} onClick={() => onChange(pieces.filter((_, j) => j !== i))}>Retirer</button>
          </li>
        ))}
      </ul>
      {pieces.length < MAX && (
        <label className="btn mt-1.5 cursor-pointer focus-within:outline-2 focus-within:outline-accent">
          <Icon name="fichier" className="size-4" />Joindre un fichier
          <input type="file" multiple accept={EXTENSIONS.join(',')} className="sr-only" onChange={choisir} />
        </label>
      )}
      {erreurs.length > 0
        ? <ul role="alert" className="erreur">{erreurs.map((m, i) => <li key={i} className="break-words">{m}</li>)}</ul>
        : <p className="hint">Journal, configuration, PDF ou ZIP, 5 Mo maximum. Retirez les mots de passe avant d'envoyer.</p>}
    </div>
  )
}
