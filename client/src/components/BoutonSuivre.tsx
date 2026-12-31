/** Suivre une technologie ou rejoindre une communauté : les deux alimentent le fil « Pour vous ». */
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { messageErreur } from '../api/erreurs'
import { adherer, suivreTechnologies } from '../api/social'
import { useAuth } from '../auth/AuthContext'
import { normaliser } from '../utils/format'
import { Icon } from './Icon'

type Props = ({ technologie: string; communaute?: never } | { communaute: string; technologie?: never }) & { nom: string; onChange?: () => void; /** Bouton de taille normale, sur toute la largeur offerte. */ large?: boolean }

export default function BoutonSuivre({ technologie, communaute, nom, onChange, large = false }: Props) {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const memeTechnologie = (t: string) => normaliser(t) === normaliser(technologie ?? '')
  const suivi = Boolean(user && (communaute ? user.communautes.includes(communaute) : user.interets.some(memeTechnologie)))
  const libelles = communaute ? ['Rejoindre', 'Membre', 'Quitter'] : ['Suivre', 'Suivi', 'Ne plus suivre']

  async function basculer() {
    if (!user) return navigate('/connexion', { state: { from: pathname + search } })
    setBusy(true)
    setError(null)
    try {
      const reponse = communaute
        ? await adherer(communaute, !suivi)
        : await suivreTechnologies(suivi ? user.interets.filter((t) => !memeTechnologie(t)) : [...user.interets, technologie!])
      setUser(reponse.user)
      onChange?.()
    } catch (err) {
      setError(messageErreur(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className={`inline-flex shrink-0 flex-col ${large ? 'items-stretch' : 'items-end'}`}>
      <button type="button" className={`btn ${large ? '' : 'btn-petit'} ${suivi ? 'border-transparent bg-surface-2 text-ink-2 hover:bg-line' : 'border-transparent bg-accent-fond text-accent hover:bg-accent-fond hover:brightness-95 dark:hover:brightness-125'}`} aria-pressed={suivi} aria-label={`${suivi ? libelles[2] : libelles[0]} ${nom}`} title={suivi ? libelles[2] : undefined} disabled={busy} onClick={basculer}><Icon name={suivi ? 'check' : 'plus'} className={large ? 'size-[18px]' : 'size-3.5 [stroke-width:2.25]'} />{suivi ? libelles[1] : libelles[0]}</button>
      {error && <span role="alert" className="erreur">{error}</span>}
    </span>
  )
}
