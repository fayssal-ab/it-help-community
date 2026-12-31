import { useState } from 'react'
import { Field } from '../ui'

export default function ChampTags({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [saisie, setSaisie] = useState('')

  function ajouter() {
    const nouveaux = saisie.split(',').map((t) => t.trim()).filter(Boolean)
    setSaisie('')
    if (nouveaux.length) onChange([...new Set([...tags, ...nouveaux])])
  }

  return (
    <>
      <Field label="Tags" hint="Validez chaque tag avec Entrée ou une virgule, ex. : wifi, dns">
        <input className="input" value={saisie} onChange={(e) => setSaisie(e.target.value)} onBlur={ajouter}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); ajouter() } }} />
      </Field>
      {tags.length > 0 && (
        <ul className="-mt-3 flex flex-wrap gap-2">
          {tags.map((t, i) => (
            <li key={`${t}-${i}`} className="inline-flex max-w-full items-center rounded border border-line bg-surface-2 pl-2 font-mono text-[12.5px]">
              <span className="truncate">{t}</span>
              <button type="button" aria-label={`Retirer le tag ${t}`} className="px-2 py-1 hover:text-accent" onClick={() => onChange(tags.filter((_, j) => j !== i))}><span aria-hidden="true">×</span></button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
