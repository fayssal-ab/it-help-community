/** Réactions d'une publication ou d'une réponse. Le serveur renvoie les totaux après chaque geste. */
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { messageErreur } from '../../api/erreurs'
import { reagir } from '../../api/social'
import { useAuth } from '../../auth/AuthContext'
import type { CibleCommentaire, EtatReactions, TypeReaction } from '../../types'
import { Icon, type IconName } from '../Icon'

const REACTIONS: Record<TypeReaction, { label: string; icon: IconName }> = {
  UTILE: { label: 'Utile', icon: 'utile' },
  MEME_PROBLEME: { label: 'Moi aussi', icon: 'meme' },
  MERCI: { label: 'Merci', icon: 'merci' },
}

export default function Reactions({ cible, cibleId, types, initial }: { cible: CibleCommentaire; cibleId: string; types: TypeReaction[]; initial: Partial<EtatReactions> }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [etat, setEtat] = useState<EtatReactions>({ reactions: initial.reactions ?? {}, mesReactions: initial.mesReactions ?? [] })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function basculer(type: TypeReaction) {
    if (!user) return navigate('/connexion', { state: { from: pathname } })
    setBusy(true)
    setError(null)
    try {
      setEtat(await reagir(cible, cibleId, type, !etat.mesReactions.includes(type)))
    } catch (err) {
      setError(messageErreur(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {types.map((type) => {
        const { label, icon } = REACTIONS[type]
        const total = etat.reactions[type] ?? 0
        const active = etat.mesReactions.includes(type)
        return (
          <button key={type} type="button" className="geste" aria-pressed={active} aria-label={`${label}, ${total}`} title={type === 'MEME_PROBLEME' ? "J'ai le même problème" : label} disabled={busy} onClick={() => basculer(type)}>
            <Icon name={icon} plein={active && type === 'MERCI'} /><span className="max-sm:hidden">{label}</span>{total > 0 && <span className="tabular-nums">{total}</span>}
          </button>
        )
      })}
      {error && <span role="alert" className="text-[13px] text-danger">{error}</span>}
    </>
  )
}
