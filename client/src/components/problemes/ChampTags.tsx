import { useState } from 'react'
import { Icon } from '../Icon'
import { Field } from '../ui'

export default function ChampTags({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [saisie, setSaisie] = useState('')

  function ajouter() {
    const nouveaux = saisie.split(',').map((t) => t.trim()).filter(Boolean)
    setSaisie('')
    if (nouveaux.length) onChange([...new Set([...tags, ...nouveaux])])
  }

  return (
    <div>
      <Field label="Tags" hint="Validez chaque tag avec Entrée ou une virgule, ex. : wifi, dns">
        <input className="input" value={saisie} onChange={(e) => setSaisie(e.target.value)} onBlur={ajouter}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); ajouter() } }} />
      </Field>
      {tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((t, i) => (
            <li key={`${t}-${i}`} className="tag inline-flex max-w-full items-center gap-1.5">
              <span className="truncate">{t}</span>
              <button type="button" aria-label={`Retirer le tag ${t}`} className="hover:text-[#C2361A]" onClick={() => onChange(tags.filter((_, j) => j !== i))}><Icon name="x" className="size-3" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
