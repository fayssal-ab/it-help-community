/**
 * Lecture d'une route GET : const { data, error, loading, reload } = useApi<{ categories: Categorie[] }>('/categories')
 * Une réponse arrivée après un changement de chemin est ignorée. `null` : rien à lire (visiteur, par exemple).
 * `intervalle` relit la route en arrière-plan ; les données affichées restent en place pendant la relecture.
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

export function useApi<T>(chemin: string | null, intervalle?: number) {
  const [version, setVersion] = useState(0)
  const [resultat, setResultat] = useState<{ id: string; chemin: string; data?: T; error?: string } | null>(null)
  const id = `${chemin}#${version}`

  useEffect(() => {
    if (chemin === null) return
    let actif = true
    lire<T>(id, chemin).then(
      (data) => { if (actif) setResultat({ id, chemin, data }) },
      (err) => { if (actif) setResultat((avant) => (avant?.data && avant.chemin === chemin ? avant : { id, chemin, error: messageErreur(err) })) },
    )
    return () => { actif = false }
  }, [id, chemin])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  useEffect(() => {
    if (!intervalle) return
    const minuteur = setInterval(() => { if (!document.hidden) reload() }, intervalle)
    return () => clearInterval(minuteur)
  }, [intervalle, reload])

  const courant = resultat && resultat.chemin === chemin && (resultat.data || resultat.id === id) ? resultat : null
  return { data: courant?.data, error: courant?.error, loading: chemin !== null && !courant, reload }
}
