import { useSyncExternalStore } from 'react'

export type Theme = 'clair' | 'sombre' | 'auto'
const CLE = 'ihc.theme'

// Un seul état pour toute la page : le choix du système est suivi même quand aucun menu n'est ouvert
const systeme = matchMedia('(prefers-color-scheme: dark)')
const abonnes = new Set<() => void>()
let theme = (localStorage.getItem(CLE) as Theme | null) ?? 'auto'

function appliquer() {
  const sombre = theme === 'sombre' || (theme === 'auto' && systeme.matches)
  document.documentElement.dataset.theme = sombre ? 'sombre' : 'clair'
  // La barre d'état du téléphone prend la couleur de la barre du haut (jeton --fond)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', sombre ? '#1b1e23' : '#ffffff')
}
systeme.addEventListener('change', appliquer)
appliquer()

function setTheme(choix: Theme) {
  theme = choix
  localStorage.setItem(CLE, choix)
  appliquer()
  abonnes.forEach((prevenir) => prevenir())
}

function abonner(prevenir: () => void) {
  abonnes.add(prevenir)
  return () => { abonnes.delete(prevenir) }
}

/** Clair, sombre, ou celui du système. index.html applique le même choix avant le premier affichage. */
export const useTheme = () => ({ theme: useSyncExternalStore(abonner, () => theme), setTheme })
