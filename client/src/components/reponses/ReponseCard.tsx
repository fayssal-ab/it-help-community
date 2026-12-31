import { useState } from 'react'
import { Link } from 'react-router-dom'
import { modererReponse } from '../../api/admin'
import { messageErreur } from '../../api/erreurs'
import { accepterReponse, modifierReponse, type SuiviProbleme } from '../../api/reponses'
import { useAuth } from '../../auth/AuthContext'
import type { Reponse } from '../../types'
import { dateFr, ilYA } from '../../utils/format'
import ConfirmDialog from '../commun/ConfirmDialog'
import FormulaireTexte from '../commun/FormulaireTexte'
import Texte from '../Texte'
import { Icon } from '../Icon'
import Reactions from '../problemes/Reactions'
import { Alert, Avatar, Membre } from '../ui'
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
    <article id={`reponse-${r._id}`} className={`flex scroll-mt-16 gap-3 border-b border-line px-4 py-4 md:scroll-mt-0 ${r.estAcceptee ? 'bg-ok-fond' : ''}`}>
      <Avatar user={r.auteur} />
      <div className="min-w-0 flex-1 space-y-2.5">
        <header className="flex flex-wrap items-center justify-between gap-x-4">
          <p className="flex min-w-0 flex-wrap items-center gap-x-1.5"><Membre auteur={r.auteur} className="text-sm" /><time className="meta" dateTime={r.createdAt} title={dateFr(r.createdAt)}>{ilYA(r.createdAt)}</time></p>
          {r.estAcceptee && <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-ok"><Icon name="check" className="size-4" />Solution retenue</h3>}
        </header>
        {r.salon && (
          <p className="meta flex flex-wrap items-center gap-1.5"><Icon name="salon" className="size-4" />Rédigée dans un <Link to={`/salons/${r.salon}`} className="lien">salon d'aide</Link>
            {r.contributeurs && r.contributeurs.length > 0 && <>avec {r.contributeurs.map((c) => `${c.prenom} ${c.nom}`).join(', ')}</>}</p>
        )}

        {edition
          ? <FormulaireTexte label="Modifier votre réponse" action="Enregistrer" max={10000} lignes={6} initial={r.contenu} onCancel={() => setEdition(false)}
              onSubmit={async (contenu) => { onChange((await modifierReponse(r._id, contenu)).reponse); setEdition(false) }} />
          : <Texte>{r.contenu}</Texte>}

        {error && <Alert>{error}</Alert>}
        {!edition && (
          <div className="-ml-2 flex flex-wrap items-center gap-x-1">
            <Reactions cible="Reponse" cibleId={r._id} types={['UTILE', 'MERCI']} initial={r} />
            {estAuteur && <button type="button" className="geste" onClick={() => setEdition(true)}>Modifier</button>}
            {estAdmin && <button type="button" className="geste hover:text-danger" onClick={() => setSuppression(true)}>Supprimer</button>}
            {peutAccepter && !r.estAcceptee && <button type="button" className="btn btn-petit ml-auto" onClick={accepter} disabled={busy}><Icon name="check" className="size-4 text-ok" />Retenir comme solution</button>}
          </div>
        )}

        <Commentaires cible="Reponse" cibleId={r._id} />

      {suppression && (
        <ConfirmDialog titre="Supprimer cette réponse ?" action="Supprimer définitivement" onClose={() => setSuppression(false)}
          onConfirm={async () => onDeleted((await modererReponse(r._id)).probleme)}>
          <p>La réponse et ses commentaires seront supprimés. Cette action est définitive.</p>
        </ConfirmDialog>
      )}
      </div>
    </article>
  )
}
