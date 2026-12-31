import { useSyncExternalStore } from 'react'

const requete = matchMedia('(width < 48rem)')
const abonner = (prevenir: () => void) => {
  requete.addEventListener('change', prevenir)
  return () => requete.removeEventListener('change', prevenir)
}

/** Vrai sous 768 px, quand un menu devient une feuille ou qu'un geste change de forme. Pour la mise en page seule, préférer `max-md:`. */
export const useMobile = () => useSyncExternalStore(abonner, () => requete.matches)
