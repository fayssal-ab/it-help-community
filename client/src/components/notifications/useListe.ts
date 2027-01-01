import { useState } from 'react'
import { cheminNotifications, type PageNotifications } from '../../api/notifications'
import { messageErreur } from '../../api/erreurs'
import { useApi } from '../../hooks/useApi'
import { toutLire } from './nonLues'

/** Une page de notifications ; celles qu'on vient de lire changent d'aspect sans attendre la relecture. */
export function useListe(options: { page?: number; nonLues?: boolean }) {
  const { data, error, loading, reload } = useApi<PageNotifications>(cheminNotifications(options), 30_000)
  const [lues, setLues] = useState<ReadonlySet<string>>(new Set())
  const [echec, setEchec] = useState<string | null>(null)
  const marquer = (...ids: string[]) => setLues((l) => new Set([...l, ...ids]))

  async function toutMarquer() {
    setEchec(null)
    try {
      await toutLire()
      marquer(...(data?.notifications.map((n) => n._id) ?? []))
      reload()
    } catch (err) {
      setEchec(messageErreur(err))
    }
  }

  return { data, error, loading, reload, echec, toutMarquer, marquer, estLue: (n: { _id: string; lue: boolean }) => n.lue || lues.has(n._id) }
}
