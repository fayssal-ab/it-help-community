/** Une publication dans le fil : assez de contenu pour aider sans l'ouvrir, et les gestes sur place. */
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { imageUrl } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import type { Probleme } from '../../types'
import { compter, dateFr, duree, extrait, ilYA, minutesEntre, premierCode, tempsLecture } from '../../utils/format'
import { reactionsPossibles } from '../../utils/problemes'
import Code from '../Code'
import { Icon } from '../Icon'
import Commentaires from '../reponses/Commentaires'
import { Avatar, Membre } from '../ui'
import BoutonSignet from './BoutonSignet'
import { Nature } from './Etat'
import Pieces from './Pieces'
import Reactions from './Reactions'
import Tags from './Tags'

interface Props { probleme: Probleme; niveau?: 'h2' | 'h3'; actions?: ReactNode; onSignet?: (signet: boolean) => void }

export default function Publication({ probleme: p, niveau: Titre = 'h2', actions, onSignet }: Props) {
  const { user } = useAuth()
  const [ouverts, setOuverts] = useState(false)
  const [commentaires, setCommentaires] = useState(p.nbCommentaires ?? 0)
  const chemin = `/problemes/${p._id}`
  const code = premierCode(p.description)
  const auteur = typeof p.auteur === 'string' ? null : p.auteur

  return (
    <article className="flex gap-3 border-b border-line px-4 pt-4 pb-2">
      <Avatar user={auteur} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3 text-[13px]">
          <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-muted">
            <Membre auteur={p.auteur} className="text-sm text-ink" />
            <Link to={chemin} className="hover:underline"><time dateTime={p.createdAt} title={dateFr(p.createdAt)}>{ilYA(p.createdAt)}</time></Link>
            {p.categorie && <span>dans <Link to={`/communautes/${p.categorie._id}`} className="hover:text-ink hover:underline">{p.categorie.libelle}</Link></span>}
          </p>
          <Nature probleme={p} />
        </div>

        <Titre className="titre mt-1 text-[16px] leading-[1.4]"><Link to={chemin} className="hover:text-accent">{p.titre}</Link></Titre>
        <p className={`mt-1 break-words text-ink-2 ${p.type === 'ARTICLE' ? 'line-clamp-4' : 'line-clamp-3'}`}>{extrait(p.description)}</p>
        {p.type === 'ARTICLE' && <p className="meta mt-1">{tempsLecture(p.description)}</p>}

        {code && !p.solution && <div className="mt-2.5"><Code {...code} lignes={6} /></div>}
        {p.images.length > 0 && (
          <Link to={chemin} aria-label={`Voir ${compter(p.images.length, 'image')}`} className={`mt-2.5 grid gap-1 overflow-hidden rounded-md border border-line bg-surface ${p.images.length > 1 ? 'grid-cols-2' : ''}`}>
            {p.images.slice(0, 2).map((image) => <img key={image} src={imageUrl(image)} alt="" loading="lazy" className="max-h-72 w-full object-cover object-top" />)}
          </Link>
        )}
        {p.pieces && p.pieces.length > 0 && <div className="mt-2.5"><Pieces pieces={p.pieces} /></div>}
        {p.solution && <Solution probleme={p} />}
        {p.salon && (
          <p className="mt-2.5 flex flex-wrap items-center gap-x-2 rounded-md bg-accent-fond px-3 py-2 text-sm">
            <Icon name="salon" className="size-4 text-accent" /><span>Salon d'aide ouvert, {compter(p.salon.participants, 'participant')}</span>
            <Link to={`/salons/${p.salon._id}`} className="lien ml-auto font-medium">Entrer</Link>
          </p>
        )}
        {p.tags.length > 0 && <div className="mt-2.5 flex flex-wrap gap-1.5"><Tags tags={p.tags} /></div>}

        <div className="mt-1.5 -ml-2 flex flex-wrap items-center">
          {p.type === 'PROBLEME' && <Link to={`${chemin}#reponses`} className="geste" aria-label={compter(p.nbReponses, 'réponse')} title="Réponses"><Icon name="reponse" />{p.nbReponses > 0 ? <><span className="tabular-nums">{p.nbReponses}</span><span className="max-sm:hidden">{p.nbReponses > 1 ? 'réponses' : 'réponse'}</span></> : <span className="max-sm:hidden">Répondre</span>}</Link>}
          <button type="button" className="geste" aria-expanded={ouverts} aria-label={`Commentaires, ${commentaires}`} onClick={() => setOuverts(!ouverts)}><Icon name="commentaire" /><span className="max-sm:hidden">Commenter</span>{commentaires > 0 && <span className="tabular-nums">{commentaires}</span>}</button>
          <Reactions cible="Probleme" cibleId={p._id} types={reactionsPossibles(user, p)} initial={p} />
          <span className="ml-auto flex items-center"><BoutonSignet id={p._id} initial={Boolean(p.signet)} onChange={onSignet} /></span>
        </div>
        {actions && <div className="flex flex-wrap gap-4 pb-2">{actions}</div>}
        {ouverts && <div className="border-t border-line py-3"><Commentaires cible="Probleme" cibleId={p._id} ouvert onCompte={setCommentaires} /></div>}
      </div>
    </article>
  )
}

function Solution({ probleme: p }: { probleme: Probleme }) {
  const s = p.solution!
  return (
    <Link to={`/problemes/${p._id}#reponse-${s._id}`} className="mt-2.5 block rounded-md border border-line bg-ok-fond px-3 py-2.5 hover:border-line-2">
      <span className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-ink-2">
        <Icon name="check" className="size-4 text-ok" /><span className="font-medium text-ok">Solution</span>
        {s.collective ? 'rédigée dans un salon' : `de ${s.auteur ? `${s.auteur.prenom} ${s.auteur.nom}` : 'un ancien membre'}`}
        {p.resoluLe && <span className="text-muted">en {duree(minutesEntre(p.createdAt, p.resoluLe))}</span>}
      </span>
      <span className="mt-1 line-clamp-2 text-sm break-words">{extrait(s.extrait)}</span>
    </Link>
  )
}
