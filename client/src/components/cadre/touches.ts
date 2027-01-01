import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { LIENS } from './liens'

const CLE = 'ihc.raccourcis'
export const toucheSeule = { lire: () => localStorage.getItem(CLE) !== 'non', ecrire: (oui: boolean) => localStorage.setItem(CLE, oui ? 'oui' : 'non') }

/** Raccourcis à une touche, ignorés pendant une saisie ou sous une boîte de dialogue. Ctrl K et / sont tenus par RechercheRapide. */
export function useRaccourcis(onAide: () => void) {
  const navigate = useNavigate()
  const attendG = useRef(0)
  useEffect(() => {
    const ecouter = (e: KeyboardEvent) => {
      if (!libre(e)) return
      const touche = e.key.toLowerCase()
      const suiteDeG = Date.now() - attendG.current < 1200
      attendG.current = touche === 'g' ? Date.now() : 0
      const lien = suiteDeG && LIENS.find((l) => l.touche === touche)
      if (lien) navigate(lien.to)
      else if (touche === 'p') navigate('/problemes/nouveau')
      else if (touche === '?') onAide()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', ecouter)
    return () => window.removeEventListener('keydown', ecouter)
  }, [navigate, onAide])
}

export function libre(e: KeyboardEvent) {
  const cible = e.target as HTMLElement
  return !(e.ctrlKey || e.metaKey || e.altKey || e.repeat || cible.isContentEditable || cible.closest?.('input, textarea, select') || document.querySelector('dialog[open]') || !toucheSeule.lire())
}
