/** Suivre une technologie ou rejoindre une communauté : les deux alimentent le fil « Pour vous ». */
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { messageErreur } from '../api/erreurs'
import { adherer, suivreTechnologies } from '../api/social'
import { useAuth } from '../auth/AuthContext'
import { normaliser } from '../utils/format'

type Props = ({ technologie: string; communaute?: never } | { communaute: string; technologie?: never }) & { nom: string; onChange?: () => void }

export default function BoutonSuivre({ technologie, communaute, nom, onChange }: Props) {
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
    <span className="inline-flex shrink-0 flex-col items-end">
      <button type="button" className={`btn btn-petit ${suivi ? 'text-muted' : ''}`} aria-pressed={suivi} aria-label={`${suivi ? libelles[2] : libelles[0]} ${nom}`} title={suivi ? libelles[2] : undefined} disabled={busy} onClick={basculer}>{suivi ? libelles[1] : libelles[0]}</button>
      {error && <span role="alert" className="erreur">{error}</span>}
    </span>
  )
}
