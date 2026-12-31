import { useEffect, useState, type InputHTMLAttributes } from 'react'
import { Icon } from '../Icon'

const DELAI = 400

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & { value: string; onChange: (v: string) => void }

/** Une loupe, le texte, et de quoi l'effacer. Répond à chaque frappe. */
export function ChampLoupe({ value, onChange, className = '', ...props }: Props) {
  return (
    <span className={`relative block ${className}`}>
      <Icon name="recherche" className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-muted" />
      <input {...props} className="input rounded-full border-transparent bg-surface-2 px-10 [&::-webkit-search-cancel-button]:appearance-none" value={value} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button type="button" aria-label="Effacer" className="absolute inset-y-0 right-1 grid w-8 max-md:w-11 place-items-center rounded-full text-muted hover:text-ink" onClick={() => onChange('')}>
          <Icon name="x" className="size-4" />
        </button>
      )}
    </span>
  )
}

export default function ChampRecherche({ value, onChange, ...props }: Props) {
  const [saisie, setSaisie] = useState(value)
  const [envoye, setEnvoye] = useState(value)
  const [precedent, setPrecedent] = useState(value)


  if (value !== precedent) {
    setPrecedent(value)
    if (value !== envoye) {
      setSaisie(value)
      setEnvoye(value)
    }
  }

  useEffect(() => {
    const texte = saisie.trim()
    if (texte === value) return
    const minuteur = setTimeout(() => { setEnvoye(texte); onChange(texte) }, DELAI)
    return () => clearTimeout(minuteur)
  }, [saisie, value, onChange])

  return <ChampLoupe {...props} value={saisie} onChange={setSaisie} />
}
