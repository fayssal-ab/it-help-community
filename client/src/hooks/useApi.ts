/**
 * Lecture d'une route GET : const { data, error, loading, reload } = useApi<{ categories: Categorie[] }>('/categories')
 * Une réponse arrivée après un changement de chemin est ignorée.
 */
import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import { messageErreur } from '../api/erreurs'

// Requêtes en cours, partagées : en développement, StrictMode lance chaque effet deux fois
// et GET /problemes/:id compterait alors deux vues.
const enCours = new Map<string, Promise<unknown>>()

function lire<T>(id: string, chemin: string) {
  let requete = enCours.get(id) as Promise<T> | undefined
  if (!requete) {
    requete = api.get<T>(chemin).finally(() => enCours.delete(id))
    enCours.set(id, requete)
  }
  return requete
}

export function useApi<T>(chemin: string) {
  const [version, setVersion] = useState(0)
  const [resultat, setResultat] = useState<{ id: string; data?: T; error?: string } | null>(null)
  const id = `${chemin}#${version}`

  useEffect(() => {
    let actif = true
    lire<T>(id, chemin).then(
      (data) => { if (actif) setResultat({ id, data }) },
      (err) => { if (actif) setResultat({ id, error: messageErreur(err) }) },
    )
    return () => { actif = false }
  }, [id, chemin])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const courant = resultat?.id === id ? resultat : null
  return { data: courant?.data, error: courant?.error, loading: !courant, reload }
}
