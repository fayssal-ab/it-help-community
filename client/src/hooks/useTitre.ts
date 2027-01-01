import { useEffect } from 'react'

/** Titre de l'onglet : « Index — IT Help Community ». */
export function useTitre(titre?: string) {
  useEffect(() => {
    document.title = titre ? `${titre} — IT Help Community` : 'IT Help Community'
  }, [titre])
}
