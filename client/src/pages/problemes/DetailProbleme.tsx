import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { auteurId, cheminProbleme } from '../../api/problemes'
import { cheminReponses, cloturerProbleme, type SuiviProbleme } from '../../api/reponses'
import { useAuth } from '../../auth/AuthContext'
import ConfirmDialog from '../../components/commun/ConfirmDialog'
import { Chargement, Erreur } from '../../components/commun/etats'
import { Similaires } from '../../components/Contexte'
import { Icon } from '../../components/Icon'
import Page, { Bloc } from '../../components/Page'
import BoutonSignet from '../../components/problemes/BoutonSignet'
import { Nature } from '../../components/problemes/Etat'
import Galerie from '../../components/problemes/Galerie'
import Lecture from '../../components/problemes/Lecture'
import OuvrirSalon from '../../components/problemes/OuvrirSalon'
import Pieces from '../../components/problemes/Pieces'
import Reactions from '../../components/problemes/Reactions'
import SupprimerProbleme from '../../components/problemes/SupprimerProbleme'
import Tags from '../../components/problemes/Tags'
import Chronologie from '../../components/reponses/Chronologie'
import Commentaires from '../../components/reponses/Commentaires'
import Reponses from '../../components/reponses/Reponses'
import Texte from '../../components/Texte'
import { Alert, Avatar, Membre } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useFlash } from '../../hooks/useFlash'
import { useTitre } from '../../hooks/useTitre'
import type { Probleme, Reponse } from '../../types'
import { compter, dateFr, ilYA, tempsLecture } from '../../utils/format'
import { peutGerer, reactionsPossibles } from '../../utils/problemes'

export default function DetailProbleme() {
  const { id = '' } = useParams()
  const probleme = useApi<{ probleme: Probleme }>(cheminProbleme(id))
  const reponses = useApi<{ reponses: Reponse[] }>(cheminReponses(id))
  const flash = useFlash()
  useTitre(probleme.data?.probleme.titre)
  const relire = () => { probleme.reload(); reponses.reload() }

  if (probleme.loading || (reponses.loading && !probleme.error)) return <Chargement />
  if (!probleme.data) return <Erreur message={probleme.error ?? 'Réponse du serveur illisible'} onRetry={relire} />
  return (
    <Detail key={id} probleme={probleme.data.probleme} initiales={reponses.data?.reponses} flash={flash}
      erreurReponses={!reponses.data && <Erreur message={reponses.error ?? 'Réponse du serveur illisible'} onRetry={relire} />} />
  )
}

function Detail({ probleme, initiales, erreurReponses, flash }: { probleme: Probleme; initiales?: Reponse[]; erreurReponses: ReactNode; flash: string | null }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { hash } = useLocation()
  const [params, setParams] = useSearchParams()
  const lecture = params.get('lecture') === '1'
  // Partie 3 : le statut et le nombre de réponses changent sur place (relire le problème compterait une vue de plus)
  const [p, setP] = useState(probleme)
  const [reponses, setReponses] = useState(initiales ?? [])
  const [cloture, setCloture] = useState(false)
  const suivre = ({ statut, nbReponses, resoluLe }: SuiviProbleme) => setP((avant) => ({ ...avant, statut, nbReponses, resoluLe }))
  const estProbleme = p.type === 'PROBLEME'
  const quitter = useCallback(() => setParams({}, { replace: true }), [setParams])

  // Le contenu arrive après la navigation : le navigateur n'a pas pu suivre l'ancre lui-même
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  const chronologie = estProbleme && !erreurReponses && <Chronologie probleme={p} reponses={reponses} />
  return (
    <>
      {lecture && <Lecture probleme={p} reponses={reponses} onQuitter={quitter} />}
      {/* Masqué, pas démonté : une réponse en cours de rédaction survit au mode lecture */}
      <div hidden={lecture}>
        <Page aside={<>
          {chronologie && <Bloc titre="De la question à la solution">{chronologie}</Bloc>}
          <Similaires id={p._id} />
          <Bloc titre="Détails">
            <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-y-1.5 text-sm">
              <dt className="text-muted">Communauté</dt><dd>{p.categorie ? <Link to={`/communautes/${p.categorie._id}`} className="lien">{p.categorie.libelle}</Link> : 'Aucune'}</dd>
              {p.systeme && <><dt className="text-muted">Système</dt><dd className="break-words">{p.systeme}</dd></>}
              <dt className="text-muted">Publié le</dt><dd>{dateFr(p.createdAt)}</dd>
              <dt className="text-muted">Lectures</dt><dd>{compter(p.vues, 'vue')}</dd>
            </dl>
          </Bloc>
        </>}>
          <article className="border-b border-line px-4 pt-4 pb-3">
            {flash && <div className="mb-4"><Alert tone="success">{flash}</Alert></div>}
            <header className="flex items-start gap-3">
              <Avatar user={typeof p.auteur === 'string' ? null : p.auteur} />
              <div className="min-w-0 flex-1 text-sm">
                <Membre auteur={p.auteur} />
                <p className="meta"><time dateTime={p.createdAt} title={dateFr(p.createdAt)}>{ilYA(p.createdAt)}</time>{p.categorie && <> dans <Link to={`/communautes/${p.categorie._id}`} className="hover:underline">{p.categorie.libelle}</Link></>}{p.type === 'ARTICLE' && `, ${tempsLecture(p.description)}`}</p>
              </div>
              <Nature probleme={p} />
            </header>
            <h1 className="titre mt-3 text-[22px] leading-[1.3]">{p.titre}</h1>
            {p.systeme && <p className="meta mt-1 xl:hidden">{p.systeme}</p>}
            <Texte className="mt-3 text-[15px] leading-[1.6]">{p.description}</Texte>
            <div className="mt-4 space-y-3 empty:hidden">
              <Galerie images={p.images} />
              <Pieces pieces={p.pieces} />
              {p.tags.length > 0 && <div className="flex flex-wrap gap-1.5"><Tags tags={p.tags} /></div>}
              <OuvrirSalon probleme={p} />
            </div>
            <div className="mt-3 -ml-2 flex flex-wrap items-center">
              <Reactions cible="Probleme" cibleId={p._id} types={reactionsPossibles(user, p)} initial={p} />
              <button type="button" className="geste" aria-label="Mode lecture" title="Mode lecture" onClick={() => setParams({ lecture: '1' })}><Icon name="lecture" /><span className="max-sm:hidden">Lire</span></button>
              <span className="ml-auto"><BoutonSignet id={p._id} initial={Boolean(p.signet)} /></span>
            </div>
            {(peutGerer(user, p) || (estProbleme && p.statut !== 'RESOLU' && user && auteurId(p) === user.id)) && (
              <div className="mt-1 flex flex-wrap gap-5">
                {peutGerer(user, p) && <><Link to={`/problemes/${p._id}/modifier`} className="action">Modifier</Link>
                  <SupprimerProbleme probleme={p} onDeleted={() => navigate('/', { replace: true, state: { flash: 'Publication supprimée' } })} /></>}
                {estProbleme && p.statut !== 'RESOLU' && user && auteurId(p) === user.id && <button type="button" className="action" onClick={() => setCloture(true)}>Clôturer ma demande</button>}
              </div>
            )}
            {chronologie && <details className="mt-3 rounded-md border border-line px-3 py-2 xl:hidden"><summary className="text-sm font-medium">De la question à la solution</summary><div className="pt-3 pb-1">{chronologie}</div></details>}
            <div className="mt-4 border-t border-line pt-4 pb-1"><Commentaires cible="Probleme" cibleId={p._id} principal={!estProbleme} /></div>
          </article>
          {estProbleme && (erreurReponses || <Reponses probleme={p} reponses={reponses} onReponses={setReponses} onSuivi={suivre} />)}
        </Page>
      </div>
      {cloture && (
        <ConfirmDialog titre="Clôturer votre demande ?" action="Clôturer" neutre onClose={() => setCloture(false)}
          onConfirm={async () => { suivre((await cloturerProbleme(p._id)).probleme); setP((avant) => ({ ...avant, salon: null })); setCloture(false) }}>
          <p>Elle passera en « Résolu » et ne recevra plus de réponses.{p.salon && " Son salon d'aide sera fermé."}</p>
        </ConfirmDialog>
      )}
    </>
  )
}
