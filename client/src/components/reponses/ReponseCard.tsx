import { useState } from 'react'
import { Link } from 'react-router-dom'
import { modererReponse } from '../../api/admin'
import { messageErreur } from '../../api/erreurs'
import { accepterReponse, modifierReponse, type SuiviProbleme } from '../../api/reponses'
import { useAuth } from '../../auth/AuthContext'
import type { Reponse } from '../../types'
import { dateFr, ilYA } from '../../utils/format'
import ConfirmDialog from '../commun/ConfirmDialog'
import Texte from '../Texte'
import { Icon } from '../Icon'
import BoutonReagir, { ResumeReactions } from '../problemes/Reactions'
import { useReactions } from '../problemes/useReactions'
import { Alert, Avatar, Membre } from '../ui'
import Commentaires from './Commentaires'
import EditeurReponse from './EditeurReponse'

const GESTE = 'inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-meta font-medium text-ink-2 transition-colors hover:bg-surface-2 aria-expanded:text-accent max-md:min-h-11'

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
  const [saisie, setSaisie] = useState(false)
  const reactions = useReactions('Reponse', r._id, r)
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
    <article id={`reponse-${r._id}`} className={`carte scroll-mt-20 ${r.estAcceptee ? 'md:ring-2 md:ring-ok' : ''}`}>
      {r.estAcceptee && (
        <header className="flex items-center gap-2.5 bg-ok-fond md:rounded-t-xl px-4 py-2.5">
          <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-ok text-fond"><Icon name="check" className="size-4 [stroke-width:3]" /></span>
          <h3 className="titre-section text-ok">Solution retenue</h3>
        </header>
      )}
      <div className="flex items-start gap-3 px-4 pt-3.5">
        <Avatar user={r.auteur} />
        <div className="min-w-0 flex-1">
          <Membre auteur={r.auteur} className="max-w-full align-top text-corps leading-5" />
          <p className="text-meta leading-5 text-muted"><time dateTime={r.createdAt} title={dateFr(r.createdAt)}>{ilYA(r.createdAt)}</time></p>
        </div>
        {peutAccepter && !r.estAcceptee && !edition && <button type="button" className="btn btn-petit min-h-9 border-ok text-ok hover:bg-ok-fond" onClick={accepter} disabled={busy}><Icon name="check" className="size-4" />Retenir<span className="max-sm:sr-only">comme solution</span></button>}
      </div>
      <div className="space-y-3 px-4 pt-2.5 pb-2">
        {r.salon && (
          <p className="flex flex-wrap items-center gap-1.5 text-meta text-ink-2"><Icon name="salon" className="size-4 text-accent" />Rédigée dans un <Link to={`/salons/${r.salon}`} className="lien">salon d'aide</Link>
            {r.contributeurs && r.contributeurs.length > 0 && <>avec {r.contributeurs.map((c) => `${c.prenom} ${c.nom}`).join(', ')}</>}</p>
        )}
        {edition
          ? <EditeurReponse label="Modifier votre réponse" action="Enregistrer" initial={r.contenu} onCancel={() => setEdition(false)}
              onSubmit={async (contenu) => { onChange((await modifierReponse(r._id, contenu)).reponse); setEdition(false) }} />
          : <Texte>{r.contenu}</Texte>}
        {error && <Alert>{error}</Alert>}
        {reactions.error && <Alert>{reactions.error}</Alert>}
        {!edition && (
          <div className="-mx-2.5 flex flex-wrap items-center">
            <BoutonReagir suivi={reactions} types={['UTILE', 'MERCI']} className={GESTE} />
            <button type="button" className={GESTE} aria-expanded={saisie} aria-label="Commenter cette réponse" onClick={() => setSaisie(!saisie)}><Icon name="commentaire" />Commenter</button>
            {estAuteur && <button type="button" className={GESTE} onClick={() => setEdition(true)}><Icon name="crayon" />Modifier</button>}
            {estAdmin && <button type="button" className={`${GESTE} hover:text-danger`} onClick={() => setSuppression(true)}><Icon name="corbeille" />Supprimer</button>}
            <span className="ml-auto px-2.5 text-meta text-ink-2"><ResumeReactions suivi={reactions} /></span>
          </div>
        )}
      </div>
      <div className="px-4 pb-3 empty:hidden"><Commentaires cible="Reponse" cibleId={r._id} ouvert={saisie} focus /></div>
      {suppression && (
        <ConfirmDialog titre="Supprimer cette réponse ?" action="Supprimer définitivement" onClose={() => setSuppression(false)}
          onConfirm={async () => onDeleted((await modererReponse(r._id)).probleme)}>
          <p>La réponse et ses commentaires seront supprimés. Cette action est définitive.</p>
        </ConfirmDialog>
      )}
    </article>
  )
}
