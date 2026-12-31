/**
 * Nombre de notifications non lues, partagé par la cloche, son panneau et la page Notifications.
 * Relu toutes les 30 s tant que l'onglet est visible, et dès qu'il le redevient.
 */
import { useEffect, useSyncExternalStore } from 'react'
import { compterNonLues, marquerLue, toutMarquerLu } from '../../api/notifications'
import { useAuth } from '../../auth/AuthContext'

const INTERVALLE = 30_000
let nonLues = 0
// Change à chaque écriture : une relecture partie avant est alors ignorée
let version = 0
const abonnes = new Set<() => void>()

function ecrire(n: number) {
  version += 1
  nonLues = n
  abonnes.forEach((prevenir) => prevenir())
}
const sAbonner = (prevenir: () => void) => {
  abonnes.add(prevenir)
  return () => { abonnes.delete(prevenir) }
}

export async function lireUne(id: string) { ecrire((await marquerLue(id)).nonLues) }
export async function toutLire() { ecrire((await toutMarquerLu()).nonLues) }

export const useNonLues = () => useSyncExternalStore(sAbonner, () => nonLues)

/** À appeler une seule fois, dans la cloche. */
export function useSuiviNotifications() {
  const id = useAuth().user?.id
  useEffect(() => {
    if (!id) return
    const relire = () => {
      if (document.hidden) return
      const depart = version
      // Serveur injoignable : on garde le dernier nombre connu, l'essai suivant est dans 30 s
      compterNonLues().then((r) => { if (depart === version) ecrire(r.nonLues) }, () => {})
    }
    relire()
    const minuteur = setInterval(relire, INTERVALLE)
    document.addEventListener('visibilitychange', relire)
    return () => {
      clearInterval(minuteur)
      document.removeEventListener('visibilitychange', relire)
      ecrire(0)
    }
  }, [id])
}
