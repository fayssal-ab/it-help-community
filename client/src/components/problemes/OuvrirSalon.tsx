/** L'entrée du salon d'aide depuis la question : y entrer s'il est ouvert, l'ouvrir si on en a le droit. */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { messageErreur } from '../../api/erreurs'
import { auteurId } from '../../api/problemes'
import { ouvrirSalon } from '../../api/salons'
import { useAuth } from '../../auth/AuthContext'
import type { Probleme } from '../../types'
import { compter } from '../../utils/format'
import { Icon } from '../Icon'

export default function OuvrirSalon({ probleme: p }: { probleme: Probleme }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (p.type !== 'PROBLEME' || p.statut === 'RESOLU') return null
  const peutOuvrir = user && (user.role !== 'User' || auteurId(p) === user.id)
  if (!p.salon && !peutOuvrir) return null

  async function ouvrir() {
    setBusy(true)
    setError(null)
    try {
      navigate(`/salons/${(await ouvrirSalon(p._id)).salon._id}`)
    } catch (err) {
      setError(messageErreur(err))
      setBusy(false)
    }
  }

  return (
    <section aria-label="Salon d'aide" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-accent-fond px-4 py-3 max-md:[&>.btn]:w-full">
      <Icon name="salon" className="size-5 text-accent" />
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-sm font-medium">{p.salon ? `Salon d'aide ouvert, ${compter(p.salon.participants, 'participant')}` : 'Avancer à plusieurs'}</p>
        <p className="meta">{p.salon ? 'Les membres cherchent en direct et rédigent la solution ensemble.' : "Un salon d'aide réunit les membres en direct autour de cette question, pendant 24 heures."}</p>
        {error && <p role="alert" className="erreur">{error}</p>}
      </div>
      {p.salon ? <Link to={`/salons/${p.salon._id}`} className="btn btn-plein">Entrer dans le salon</Link>
        : <button type="button" className="btn" disabled={busy} onClick={ouvrir}>{busy ? 'Ouverture…' : "Ouvrir un salon d'aide"}</button>}
    </section>
  )
}
