/** Un salon suivi en direct : relu toutes les 2,5 s tant que l'onglet est visible et que le salon est ouvert. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { messageErreur } from '../api/erreurs'
import { lireSalon } from '../api/salons'
import type { MessageSalon, Salon } from '../types'

const INTERVALLE = 2500

export function useSalon(id: string) {
  const [salon, setSalon] = useState<Salon>()
  const [messages, setMessages] = useState<MessageSalon[]>([])
  const [error, setError] = useState<string | null>(null)
  const dernier = useRef<string | undefined>(undefined)
  const enCours = useRef<Promise<void> | null>(null)

  // Une seule lecture à la fois : deux réponses croisées ajouteraient les mêmes messages
  const relire = useCallback(async () => {
    while (enCours.current) await enCours.current
    enCours.current = lireSalon(id, dernier.current).then((r) => {
      setSalon(r.salon)
      setError(null)
      if (!r.messages.length) return
      dernier.current = r.messages[r.messages.length - 1]._id
      setMessages((l) => [...l, ...r.messages])
    }, (err) => setError(messageErreur(err))).finally(() => { enCours.current = null })
    await enCours.current
  }, [id])

  const ouvert = salon?.statut !== 'FERME'
  useEffect(() => {
    if (!ouvert) return
    const suivre = () => { if (!document.hidden && !enCours.current) void relire() }
    suivre()
    const minuteur = setInterval(suivre, INTERVALLE)
    document.addEventListener('visibilitychange', suivre)
    return () => { clearInterval(minuteur); document.removeEventListener('visibilitychange', suivre) }
  }, [ouvert, relire])

  return { salon, messages, error, relire, setSalon }
}
