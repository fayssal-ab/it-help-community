import { useEffect, useState } from 'react'

export type Theme = 'clair' | 'sombre' | 'auto'
const CLE = 'ihc.theme'

/** Clair, sombre, ou celui du système. index.html applique le même choix avant le premier affichage. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem(CLE) as Theme | null) ?? 'auto')
  useEffect(() => {
    const systeme = matchMedia('(prefers-color-scheme: dark)')
    const appliquer = () => { document.documentElement.dataset.theme = theme === 'sombre' || (theme === 'auto' && systeme.matches) ? 'sombre' : 'clair' }
    appliquer()
    localStorage.setItem(CLE, theme)
    systeme.addEventListener('change', appliquer)
    return () => systeme.removeEventListener('change', appliquer)
  }, [theme])
  return { theme, setTheme }
}
