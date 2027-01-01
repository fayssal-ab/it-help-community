/** Une publication dans le fil : assez de contenu pour aider sans l'ouvrir, et les gestes sur place. */
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Probleme } from '../../types'
import { compter, dateFr, duree, extrait, ilYA, ilYACourt, minutesEntre, premierCode, tempsLecture } from '../../utils/format'
import Code from '../Code'
import { Icon } from '../Icon'
import Commentaires from '../reponses/Commentaires'
import Texte from '../Texte'
import { Avatar, Membre } from '../ui'
import Annonce from './Annonce'
import { Nature } from './Etat'
import Galerie from './Galerie'
import Gestes from './Gestes'
import MenuPublication from './MenuPublication'
import Pieces from './Pieces'
import Tags from './Tags'
import { usePartage } from './usePartage'

const LIGNES = 6

interface Props { probleme: Probleme; niveau?: 'h2' | 'h3'; onSignet?: (signet: boolean) => void; onSupprime?: () => void }

export default function Publication({ probleme: p, niveau: Titre = 'h2', onSignet, onSupprime }: Props) {
  const [ouverts, setOuverts] = useState(false)
  const [commentaires, setCommentaires] = useState(p.nbCommentaires ?? 0)
  const [supprimee, setSupprimee] = useState(false)
  const chemin = `/problemes/${p._id}`
  const partage = usePartage(chemin, p.titre)
  if (supprimee) return <p role="status" className="carte px-4 py-3 text-sm text-ink-2">Publication supprimée</p>

  return (
    <article className="carte">
      <EnTete probleme={p}>
        <MenuPublication probleme={p} onCopier={partage.copier} annoncer={partage.annoncer} onSignet={onSignet} onSupprime={() => { setSupprimee(true); onSupprime?.() }} />
      </EnTete>
      <div className="px-4 pt-2.5 pb-3 max-md:pt-2">
        <Titre className="titre-carte"><Link to={chemin} className="hover:underline">{p.titre}</Link></Titre>
        <Corps probleme={p} />
        {p.tags.length > 0 && <div className="mt-2.5 flex flex-wrap gap-1.5"><Tags tags={p.tags} /></div>}
      </div>
      <Galerie images={p.images} />
      {p.pieces && p.pieces.length > 0 && <div className={`px-4 pb-3 ${p.images.length ? 'pt-3' : 'pt-1'}`}><Pieces pieces={p.pieces} /></div>}
      {p.solution && <Solution probleme={p} />}
      {p.salon && (
        <Link to={`/salons/${p.salon._id}`} className="group mx-4 mb-1 flex items-center gap-3 rounded-lg bg-accent-fond px-3 py-2.5 text-sm">
          <Icon name="salon" className="size-5 text-accent" />
          <span className="min-w-0 flex-1"><span className="font-medium">Salon d'aide ouvert</span>, {compter(p.salon.participants, 'participant')}</span>
          <span className="inline-flex items-center gap-1 font-medium text-accent group-hover:underline">Entrer<Icon name="chevron-droit" className="size-4" /></span>
        </Link>
      )}
      <Gestes probleme={p} commentaires={commentaires} deplies={ouverts} onCommenter={() => setOuverts(!ouverts)} onPartager={partage.partager} />
      {ouverts && <div className="border-t border-line px-4 py-3"><Commentaires cible="Probleme" cibleId={p._id} ouvert focus onCompte={setCommentaires} /></div>}
      <Annonce message={partage.annonce} />
    </article>
  )
}

/** Qui, quand, où, et l'état : commun au fil et à la page d'une publication. */
export function EnTete({ probleme: p, children }: { probleme: Probleme; children: ReactNode }) {
  return (
    <header className="flex items-start gap-3 pt-3 pr-2 pl-4">
      <span className="pt-0.5"><Avatar user={typeof p.auteur === 'string' ? null : p.auteur} /></span>
      <div className="min-w-0 flex-1">
        <Membre auteur={p.auteur} className="max-w-full align-top text-corps leading-5" />
        <p className="text-meta leading-5 text-muted max-md:truncate">
          <Link to={`/problemes/${p._id}`} className="hover:underline"><time dateTime={p.createdAt} title={dateFr(p.createdAt)}><span className="max-md:hidden">{ilYA(p.createdAt)}</span><span className="md:hidden">{ilYACourt(p.createdAt)}</span></time></Link>
          {p.categorie && <><span className="max-md:hidden"> dans </span><span aria-hidden="true" className="md:hidden"> · </span><Link to={`/communautes/${p.categorie._id}`} className="font-medium text-ink-2 hover:underline">{p.categorie.libelle}</Link></>}
        </p>
      </div>
      <span className="flex min-h-9 shrink-0 items-center max-md:min-h-0"><Nature probleme={p} empile /></span>
      {children}
    </header>
  )
}

function Corps({ probleme: p }: { probleme: Probleme }) {
  const [deplie, setDeplie] = useState(false)
  const texte = extrait(p.description)
  const code = premierCode(p.description)
  const max = p.type === 'ARTICLE' ? 380 : 260
  const long = texte.length > max + 40
  const reste = long || (code && (Boolean(p.solution) || code.code.split('\n').length > LIGNES || p.description.split('```').length > 3))
  const bascule = (
    <button type="button" aria-expanded={deplie} aria-label={`${deplie ? 'Replier' : 'Voir plus de'} « ${p.titre} »`} className="cible font-medium text-ink-2 hover:underline" onClick={() => setDeplie(!deplie)}>
      {deplie ? 'Voir moins' : 'Voir plus'}
    </button>
  )
  return (
    <div className="mt-1.5">
      {deplie ? <><Texte>{p.description}</Texte><p className="mt-2">{bascule}</p></> : (
        <>
          <p className="break-words">{long ? `${texte.slice(0, texte.lastIndexOf(' ', max))}… ` : `${texte} `}{reste && bascule}</p>
          {code && !p.solution && <div className="mt-2.5"><Code {...code} lignes={LIGNES} /></div>}
        </>
      )}
      {p.type === 'ARTICLE' && <p className="meta mt-1.5 flex items-center gap-1.5"><Icon name="lecture" className="size-4" />{tempsLecture(p.description)}</p>}
    </div>
  )
}

function Solution({ probleme: p }: { probleme: Probleme }) {
  const s = p.solution!
  return (
    <Link to={`/problemes/${p._id}#reponse-${s._id}`} className="group mx-4 mt-2 mb-1 flex gap-3 rounded-lg bg-ok-fond px-3 py-3">
      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-ok text-fond"><Icon name="check" className="size-4 [stroke-width:3]" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-1.5 text-meta text-ink-2">
          <span className="text-sm font-semibold text-ok">Solution retenue</span>
          <span>{s.collective ? 'rédigée dans un salon' : `de ${s.auteur ? `${s.auteur.prenom} ${s.auteur.nom}` : 'un ancien membre'}`}{p.resoluLe && `, en ${duree(minutesEntre(p.createdAt, p.resoluLe))}`}</span>
        </span>
        <span className="mt-0.5 line-clamp-3 text-sm break-words">{extrait(s.extrait)}</span>
        <span className="mt-1 inline-flex items-center gap-0.5 text-meta font-medium text-ok group-hover:underline">Lire la solution<Icon name="chevron-droit" className="size-3.5" /></span>
      </span>
    </Link>
  )
}
