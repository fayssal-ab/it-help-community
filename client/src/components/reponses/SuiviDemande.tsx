/** Panneau de droite : où en est la demande, et sa clôture par l'auteur (BF08). */
import { useState } from 'react'
import { messageErreur } from '../../api/erreurs'
import { auteurId } from '../../api/problemes'
import { cloturerProbleme, type SuiviProbleme } from '../../api/reponses'
import { useAuth } from '../../auth/AuthContext'
import type { Probleme } from '../../types'
import { compter, dateFr } from '../../utils/format'
import { Icon } from '../Icon'
import { StatutBadge } from '../problemes/Badges'
import { Alert } from '../ui'

export default function SuiviDemande({ probleme: p, onSuivi }: { probleme: Probleme; onSuivi: (suivi: SuiviProbleme) => void }) {
  const { user } = useAuth()
  const [confirmer, setConfirmer] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const resolu = p.statut === 'RESOLU'

  const etapes = [
    { titre: 'Publié', detail: dateFr(p.createdAt), fait: true },
    { titre: 'Pris en charge', detail: p.nbReponses > 0 ? compter(p.nbReponses, 'réponse') : resolu ? 'Clôturé sans réponse' : 'En attente d’un Helper', fait: p.nbReponses > 0 },
    { titre: 'Résolu', detail: resolu ? 'Demande clôturée' : 'Pas encore', fait: resolu },
  ]

  async function cloturer() {
    setBusy(true)
    setError(null)
    try {
      onSuivi((await cloturerProbleme(p._id)).probleme)
    } catch (err) {
      setError(messageErreur(err))
    } finally {
      setBusy(false)
      setConfirmer(false)
    }
  }

  return (
    <section aria-label="Suivi de la demande" className="card p-5">
      <div className="flex items-center justify-between gap-2"><h2 className="font-bold">Suivi</h2><StatutBadge statut={p.statut} /></div>
      <ol className="mt-4 space-y-3">
        {etapes.map((e) => (
          <li key={e.titre} className="flex gap-3">
            <span className={`grid size-6 shrink-0 place-items-center rounded-full ${e.fait ? 'bg-green text-white' : 'border border-line bg-paper'}`}>
              {e.fait && <Icon name="check" className="size-3.5" />}
            </span>
            <div><p className={`font-semibold ${e.fait ? '' : 'text-muted'}`}>{e.titre}</p><p className="text-xs text-muted">{e.detail}</p></div>
          </li>
        ))}
      </ol>
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      {!resolu && user && auteurId(p) === user.id && (
        <div className="mt-5 border-t border-line pt-4">
          {confirmer ? (
            <>
              <p className="text-[13px] text-muted">Une demande clôturée passe en « Résolu » et ne reçoit plus de réponses.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-ink" onClick={cloturer} disabled={busy}>{busy ? 'Clôture…' : 'Confirmer'}</button>
                <button type="button" className="btn" onClick={() => setConfirmer(false)} disabled={busy}>Annuler</button>
              </div>
            </>
          ) : <button type="button" className="btn w-full" onClick={() => setConfirmer(true)}><Icon name="lock" className="size-4" />Clôturer la demande</button>}
        </div>
      )}
    </section>
  )
}
