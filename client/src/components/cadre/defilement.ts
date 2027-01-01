import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const memoire = new Map<string, number>()

/** Une nouvelle page s'ouvre en haut, comme un clic sur l'onglet déjà actif ; « Précédent » retrouve la position, une fois la liste rechargée. */
export function useDefilement() {
  const { key, pathname, search, hash } = useLocation()
  const type = useNavigationType()
  const precedent = useRef({ key, pathname, search })

  useEffect(() => { history.scrollRestoration = 'manual' }, [])

  useLayoutEffect(() => {
    const change = precedent.current.pathname !== pathname
    const redemande = !change && precedent.current.key !== key && precedent.current.search === search
    precedent.current = { key, pathname, search }
    let observateur: ResizeObserver | undefined
    let fin: number | undefined
    const arreter = () => observateur?.disconnect()
    if (type === 'POP') {
      const y = memoire.get(key) ?? 0
      const viser = () => { window.scrollTo(0, y); if (Math.abs(window.scrollY - y) < 2) arreter() }
      if (change || y) {
        observateur = new ResizeObserver(viser)
        observateur.observe(document.body)
        fin = window.setTimeout(arreter, 3000)
      }
    } else if ((change || redemande) && !hash) window.scrollTo(0, 0)

    const noter = () => { memoire.set(key, window.scrollY) }
    window.addEventListener('scroll', noter, { passive: true })
    // Le lecteur qui défile lui-même garde la main
    window.addEventListener('wheel', arreter, { passive: true })
    window.addEventListener('touchstart', arreter, { passive: true })
    return () => {
      window.removeEventListener('scroll', noter)
      window.removeEventListener('wheel', arreter)
      window.removeEventListener('touchstart', arreter)
      arreter()
      clearTimeout(fin)
    }
  }, [key, pathname, search, hash, type])
}
