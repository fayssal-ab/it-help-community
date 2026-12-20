import { useEffect, useState, type InputHTMLAttributes } from 'react'

const DELAI = 400

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & { value: string; onChange: (v: string) => void }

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

  return <input {...props} className="input" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
}
