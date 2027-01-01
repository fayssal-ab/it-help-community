/** Réactions d'une publication ou d'une réponse. Le serveur renvoie les totaux après chaque geste. */
import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { messageErreur } from '../../api/erreurs'
import { reagir } from '../../api/social'
import { useAuth } from '../../auth/AuthContext'
import type { CibleCommentaire, EtatReactions, TypeReaction } from '../../types'

export const REACTIONS: Record<TypeReaction, { label: string; aide: string; couleur: string }> = {
  UTILE: { label: 'Utile', aide: 'Utile', couleur: 'text-p-bleu' },
  MEME_PROBLEME: { label: 'Moi aussi', aide: "J'ai le même problème", couleur: 'text-p-corail' },
  MERCI: { label: 'Merci', aide: 'Merci', couleur: 'text-p-violet' },
}

export function useReactions(cible: CibleCommentaire, cibleId: string, initial: Partial<EtatReactions>) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [etat, setEtat] = useState<EtatReactions>({ reactions: initial.reactions ?? {}, mesReactions: initial.mesReactions ?? [] })
  const [error, setError] = useState<string | null>(null)
  const enCours = useRef(false)

  async function basculer(...types: TypeReaction[]) {
    if (!user) return navigate('/connexion', { state: { from: pathname } })
    if (enCours.current) return
    enCours.current = true
    setError(null)
    try {
      for (const type of types) setEtat(await reagir(cible, cibleId, type, !etat.mesReactions.includes(type)))
    } catch (err) {
      setError(messageErreur(err))
    } finally {
      enCours.current = false
    }
  }

  const total = Object.values(etat.reactions).reduce((n, x) => n + x, 0)
  return { ...etat, total, error, basculer }
}

export type SuiviReactions = ReturnType<typeof useReactions>
