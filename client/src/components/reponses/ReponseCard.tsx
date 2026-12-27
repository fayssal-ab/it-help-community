import { useState } from 'react'
import { modererReponse } from '../../api/admin'
import { messageErreur } from '../../api/erreurs'
import { accepterReponse, modifierReponse, type SuiviProbleme } from '../../api/reponses'
import { useAuth } from '../../auth/AuthContext'
import type { Reponse } from '../../types'
import { dateFr, ilYA } from '../../utils/format'
import ConfirmDialog from '../commun/ConfirmDialog'
import FormulaireTexte from '../commun/FormulaireTexte'
import { Icon } from '../Icon'
import { Alert, Avatar, RoleBadge } from '../ui'
import Commentaires from './Commentaires'

interface Props {
  reponse: Reponse
  /** L'utilisateur connecté est l'auteur du problème : lui seul accepte une réponse. */
  peutAccepter: boolean
  onChange: (reponse: Reponse, suivi?: SuiviProbleme) => void
  onDeleted: (suivi: SuiviProbleme | null) => void
}

export default function ReponseCard({ reponse: r, peutAccepter, onChange, onDeleted }: Props) {
  const { user } = useAuth()
  const [edition, setEdition] = useState(false)
  const [suppression, setSuppression] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const estAuteur = Boolean(user && r.auteur?._id === user.id)
  const estAdmin = user?.role === 'Admin'

  async function accepter() {
    setBusy(true)
    setError(null)
    try {
      const { reponse, probleme } = await accepterReponse(r._id)
      onChange(reponse, probleme)
    } catch (err) {
      setError(messageErreur(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className={`card space-y-4 p-5 ${r.estAcceptee ? 'border-green ring-1 ring-green' : ''}`}>
      <header className="flex flex-wrap items-center gap-3">
        {r.auteur
          ? <Avatar user={{ id: r.auteur._id, prenom: r.auteur.prenom, nom: r.auteur.nom }} />
          : <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-line text-muted"><Icon name="user" /></span>}
        <div className="min-w-0 flex-1 basis-40">
          <p className="flex flex-wrap items-center gap-1.5 font-bold">
            {r.auteur ? <>{r.auteur.prenom} {r.auteur.nom}<RoleBadge role={r.auteur.role} /></> : 'Compte supprimé'}
          </p>
          <time className="text-xs text-muted" dateTime={r.createdAt} title={dateFr(r.createdAt)}>{ilYA(r.createdAt)}</time>
        </div>
        {r.estAcceptee && (
          <span className="inline-flex items-center gap-1 rounded-md bg-green-bg px-2 py-1 text-[11.5px] font-bold text-[#0E6B47]">
            <Icon name="check" className="size-3.5" />Solution acceptée
          </span>
        )}
      </header>

      {edition
        ? <FormulaireTexte label="Modifier votre réponse" action="Enregistrer" max={10000} lignes={6} initial={r.contenu} onCancel={() => setEdition(false)}
            onSubmit={async (contenu) => { onChange((await modifierReponse(r._id, contenu)).reponse); setEdition(false) }} />
        : <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">{r.contenu}</p>}

      {error && <Alert>{error}</Alert>}
      {!edition && ((peutAccepter && !r.estAcceptee) || estAuteur || estAdmin) && (
        <div className="flex flex-wrap gap-2">
          {peutAccepter && !r.estAcceptee && (
            <button type="button" className="btn btn-lime" onClick={accepter} disabled={busy}><Icon name="check" className="size-4" />Accepter cette réponse</button>
          )}
          {estAuteur && <button type="button" className="btn" onClick={() => setEdition(true)}><Icon name="edit" className="size-4" />Modifier</button>}
          {estAdmin && <button type="button" className="btn text-[#C2361A] hover:border-[#C2361A]" onClick={() => setSuppression(true)}><Icon name="trash" className="size-4" />Supprimer</button>}
        </div>
      )}

      <div className="border-t border-line pt-4"><Commentaires cible="Reponse" cibleId={r._id} /></div>

      {suppression && (
        <ConfirmDialog titre="Supprimer cette réponse ?" action="Supprimer définitivement" onClose={() => setSuppression(false)}
          onConfirm={async () => onDeleted((await modererReponse(r._id)).probleme)}>
          <p>La réponse et ses commentaires seront supprimés. Cette action est définitive.</p>
        </ConfirmDialog>
      )}
    </article>
  )
}
