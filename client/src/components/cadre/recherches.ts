import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { normaliser } from '../../utils/format'

const MAX = 6
const lire = (cle: string): string[] => {
  try {
    const liste: unknown = JSON.parse(localStorage.getItem(cle) ?? '[]')
    return Array.isArray(liste) ? liste.filter((r) => typeof r === 'string') : []
  } catch { return [] }
}

/** Dernières recherches, gardées sur cet appareil et propres à chaque compte. */
export function useRecherchesRecentes() {
  const { user } = useAuth()
  const cle = `ihc.recherches.${user?.id ?? 'visiteur'}`
  const [, relire] = useState(0)
  const recentes = lire(cle)
  const ecrire = (liste: string[]) => { localStorage.setItem(cle, JSON.stringify(liste)); relire((n) => n + 1) }
  return {
    recentes,
    retenir: (q: string) => ecrire([q, ...recentes.filter((r) => normaliser(r) !== normaliser(q))].slice(0, MAX)),
    oublier: (q: string) => ecrire(recentes.filter((r) => r !== q)),
    toutOublier: () => ecrire([]),
  }
}
