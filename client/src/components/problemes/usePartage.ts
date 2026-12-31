/** Partager par le système quand il le propose, sinon copier le lien. `annonce` confirme le geste. */
import { useEffect, useRef, useState } from 'react'

export function usePartage(chemin: string, titre: string) {
  const [annonce, setAnnonce] = useState<string | null>(null)
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(minuteur.current), [])

  function annoncer(message: string) {
    clearTimeout(minuteur.current)
    setAnnonce(message)
    minuteur.current = setTimeout(() => setAnnonce(null), 2500)
  }

  async function copier() {
    try {
      await navigator.clipboard.writeText(location.origin + chemin)
      annoncer('Lien copié')
    } catch {
      annoncer('Le navigateur a refusé la copie du lien')
    }
  }

  async function partager() {
    if (!navigator.share) return copier()
    try {
      await navigator.share({ title: titre, url: location.origin + chemin })
    } catch (err) {
      // Fermer la fenêtre de partage n'est pas une erreur
      if ((err as Error).name !== 'AbortError') await copier()
    }
  }

  return { annonce, annoncer, copier, partager }
}
