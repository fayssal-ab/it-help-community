import { useId, useState } from 'react'
import { CHEMIN_TECHNOLOGIES } from '../../api/problemes'
import { useApi } from '../../hooks/useApi'
import type { Technologie } from '../../types'
import { Icon } from '../Icon'
import { Field } from '../ui'

export default function ChampTags({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [saisie, setSaisie] = useState('')
  const liste = useId()
  // Reprendre un tag existant évite les doublons : les Helpers suivent « nodejs », pas « node.js »
  const connues = useApi<{ technologies: Technologie[] }>(CHEMIN_TECHNOLOGIES).data?.technologies ?? []

  function ajouter() {
    const nouveaux = saisie.split(',').map((t) => t.trim()).filter(Boolean)
    setSaisie('')
    if (nouveaux.length) onChange([...new Set([...tags, ...nouveaux])])
  }

  return (
    <div>
      <Field label="Tags" hint="Validez chaque tag avec Entrée ou une virgule, ex. : wifi, dns">
        <input className="input" list={liste} value={saisie} onChange={(e) => setSaisie(e.target.value)} onBlur={ajouter}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); ajouter() } }} />
      </Field>
      <datalist id={liste}>{connues.filter((t) => !tags.includes(t.nom)).map((t) => <option key={t.nom} value={t.nom} />)}</datalist>
      {tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {tags.map((t, i) => (
            <li key={`${t}-${i}`} className="inline-flex max-w-full items-center rounded-full bg-accent-fond pl-3 font-mono text-code text-accent">
              <span className="truncate">{t}</span>
              <button type="button" aria-label={`Retirer le tag ${t}`} className="grid size-8 max-md:size-11 place-items-center rounded-full hover:bg-fond" onClick={() => onChange(tags.filter((_, j) => j !== i))}><Icon name="x" className="size-3.5" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
