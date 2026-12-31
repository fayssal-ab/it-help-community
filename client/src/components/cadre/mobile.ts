/** Ce que le cadre fait sous 768 px : pages sans barres, barre du haut qui se retire, clavier ouvert. */
import { useEffect, useState } from 'react'

/** Le salon occupe tout l'écran, avec son propre retour. */
export const pleinEcran = (pathname: string) => /^\/salons\/[^/]+$/.test(pathname)
/** Le formulaire de publication tient sa propre barre du bas. */
export const sansBarreBas = (pathname: string) => pleinEcran(pathname) || /^\/problemes\/(nouveau|[^/]+\/modifier)$/.test(pathname)

/** Vrai quand on descend dans la page ; faux dès qu'on remonte, ou près du haut. */
export function useRetrait(page: string) {
  const [retrait, setRetrait] = useState<string | null>(null)
  useEffect(() => {
    let repere = window.scrollY
    const suivre = () => {
      const y = Math.max(0, window.scrollY)
      if (y < 80) { repere = y; setRetrait(null) }
      else if (y > repere + 12) { repere = y; setRetrait(page) }
      else if (y < repere - 12) { repere = y; setRetrait(null) }
    }
    window.addEventListener('scroll', suivre, { passive: true })
    return () => window.removeEventListener('scroll', suivre)
  }, [page])
  return retrait === page
}

const estSaisie = (e: EventTarget | null) => e instanceof HTMLElement && e.matches('textarea, input:not([type=checkbox], [type=radio], [type=file])')

/** Un champ a le focus : le clavier du téléphone est ouvert, la barre du bas lui laisse la place. */
export function useSaisie() {
  const [saisie, setSaisie] = useState(false)
  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout>
    const entrer = (e: FocusEvent) => { if (estSaisie(e.target)) { clearTimeout(minuteur); setSaisie(true) } }
    // Un délai : la barre ne revient pas sous le doigt qui touche « Envoyer »
    const sortir = () => { clearTimeout(minuteur); minuteur = setTimeout(() => setSaisie(estSaisie(document.activeElement)), 200) }
    document.addEventListener('focusin', entrer)
    document.addEventListener('focusout', sortir)
    return () => {
      clearTimeout(minuteur)
      document.removeEventListener('focusin', entrer)
      document.removeEventListener('focusout', sortir)
    }
  }, [])
  return saisie
}
