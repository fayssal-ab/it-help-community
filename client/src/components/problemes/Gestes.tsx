/** Sous une publication : ce qu'elle a reçu, puis les gestes, de largeur égale. */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import type { Probleme } from '../../types'
import { compter } from '../../utils/format'
import { reactionsPossibles } from '../../utils/problemes'
import { Icon } from '../Icon'
import BoutonReagir, { ResumeReactions } from './Reactions'
import { useReactions } from './useReactions'

const GESTE = 'flex min-h-10 max-md:min-h-11 w-full min-w-0 items-center justify-center gap-2 rounded-lg px-1 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 max-sm:gap-1 max-sm:px-0 max-sm:text-note max-sm:[&_svg]:size-[18px] max-[22.5rem]:flex-col max-[22.5rem]:gap-0.5 max-[22.5rem]:py-1'

interface Props {
  probleme: Probleme
  commentaires: number
  /** Dans le fil, le bouton déplie les commentaires ; sur la page, il mène à la saisie. */
  deplies?: boolean
  onCommenter: () => void
  onPartager: () => void
}

export default function Gestes({ probleme: p, commentaires, deplies, onCommenter, onPartager }: Props) {
  const { user } = useAuth()
  const suivi = useReactions('Probleme', p._id, p)
  const chemin = `/problemes/${p._id}`
  const estProbleme = p.type === 'PROBLEME'
  const peutRepondre = p.statut !== 'RESOLU' && user && user.role !== 'User'
  const compteurs: ReactNode[] = [
    commentaires > 0 && <button key="c" type="button" className="cible hover:underline" onClick={onCommenter}>{compter(commentaires, 'commentaire')}</button>,
    p.nbReponses > 0 && <Link key="r" to={`${chemin}#reponses`} className="cible hover:underline">{compter(p.nbReponses, 'réponse')}</Link>,
    p.vues > 0 && <span key="v" className="inline-flex items-center gap-1" title={compter(p.vues, 'vue')}><Icon name="oeil" className="size-4" /><span>{p.vues}</span><span className="sr-only">{p.vues > 1 ? 'vues' : 'vue'}</span></span>,
  ].filter(Boolean)

  return (
    <>
      {(suivi.total > 0 || compteurs.length > 0) && (
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 px-4 py-2 text-meta text-ink-2">
          <ResumeReactions suivi={suivi} />
          <span className="ml-auto flex flex-wrap items-center gap-x-3">{compteurs}</span>
        </div>
      )}
      {suivi.error && <p role="alert" className="px-4 pb-2 text-meta text-danger">{suivi.error}</p>}
      <div role="group" aria-label="Gestes" className="mx-4 grid auto-cols-fr grid-flow-col gap-1 max-sm:gap-0 border-t border-line py-1 max-sm:mx-1">
        <BoutonReagir suivi={suivi} types={reactionsPossibles(user, p)} className={GESTE} />
        <button type="button" className={GESTE} aria-expanded={deplies} aria-label={`Commenter, ${compter(commentaires, 'commentaire')}`} onClick={onCommenter}><Icon name="commentaire" className="size-5" /><span className="truncate">Commenter</span></button>
        {estProbleme && <Link to={`${chemin}#${peutRepondre ? 'repondre' : 'reponses'}`} className={GESTE} aria-label={`${peutRepondre ? 'Répondre' : 'Voir les réponses'}, ${compter(p.nbReponses, 'réponse')}`}><Icon name="reponse" className="size-5" /><span className="truncate">{peutRepondre ? 'Répondre' : 'Réponses'}</span></Link>}
        <button type="button" className={GESTE} onClick={onPartager}><Icon name="partager" className="size-5" /><span className="truncate">Partager</span></button>
      </div>
    </>
  )
}
