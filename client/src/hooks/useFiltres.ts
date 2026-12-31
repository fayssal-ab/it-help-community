/** Filtres des problèmes gardés dans l'URL : le lien est partageable et « Précédent » fonctionne. */
import { useSearchParams } from 'react-router-dom'

export type CleFiltre = 'q' | 'statut' | 'categorie' | 'tag' | 'type' | 'fil' | 'vue'

export function useFiltres() {
  const [params, setParams] = useSearchParams()
  const filtres = {
    q: params.get('q') ?? '',
    statut: params.get('statut') ?? '',
    categorie: params.get('categorie') ?? '',
    tag: params.get('tag') ?? '',
    type: params.get('type') ?? '',
    fil: params.get('fil') ?? '',
    vue: params.get('vue') ?? '',
    page: Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1),
  }

  /** Changer un filtre ramène à la première page. */
  function filtrer(cle: CleFiltre, valeur: string) {
    changer({ [cle]: valeur })
  }

  function changer(valeurs: Partial<Record<CleFiltre, string>>) {
    const suivant = new URLSearchParams(params)
    for (const [cle, valeur] of Object.entries(valeurs)) {
      if (valeur) suivant.set(cle, valeur)
      else suivant.delete(cle)
    }
    suivant.delete('page')
    setParams(suivant, { replace: true })
  }

  function allerPage(page: number) {
    const suivant = new URLSearchParams(params)
    if (page > 1) suivant.set('page', String(page))
    else suivant.delete('page')
    setParams(suivant)
    window.scrollTo(0, 0)
  }

  return { filtres, filtrer, changer, allerPage, reinitialiser: () => setParams({}, { replace: true }) }
}
