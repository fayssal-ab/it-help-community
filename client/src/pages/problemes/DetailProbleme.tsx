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
import Annonce from '../../components/problemes/Annonce'
import Galerie from '../../components/problemes/Galerie'
import Gestes from '../../components/problemes/Gestes'
import Lecture from '../../components/problemes/Lecture'
import MenuPublication from '../../components/problemes/MenuPublication'
import OuvrirSalon from '../../components/problemes/OuvrirSalon'
import Pieces from '../../components/problemes/Pieces'
import { EnTete } from '../../components/problemes/Publication'
import Tags from '../../components/problemes/Tags'
import { usePartage } from '../../components/problemes/usePartage'
import Chronologie from '../../components/reponses/Chronologie'
import Commentaires from '../../components/reponses/Commentaires'
import Reponses from '../../components/reponses/Reponses'
import Texte from '../../components/Texte'
import { Alert } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useFlash } from '../../hooks/useFlash'
import { useTitre } from '../../hooks/useTitre'
import type { Probleme, Reponse } from '../../types'
import { compter, dateFr, tempsLecture } from '../../utils/format'

/** Une notification peut mener à la page déjà ouverte : on la relit alors, pour montrer la réponse qui vient d'arriver. */
export default function DetailProbleme() {
  const { id = '' } = useParams()
  const { key, state } = useLocation()
  return <Contenu key={`${id}${(state as { relire?: boolean } | null)?.relire ? key : ''}`} id={id} />
}

function Contenu({ id }: { id: string }) {
  const probleme = useApi<{ probleme: Probleme }>(cheminProbleme(id))
  const reponses = useApi<{ reponses: Reponse[] }>(cheminReponses(id))
  const flash = useFlash()
  useTitre(probleme.data?.probleme.titre)
  const relire = () => { probleme.reload(); reponses.reload() }

  if (probleme.loading || (reponses.loading && !probleme.error)) return <Page><Chargement /></Page>
  if (!probleme.data) return <Page><Erreur message={probleme.error ?? 'Réponse du serveur illisible'} onRetry={relire} /></Page>
  return (
    <Detail probleme={probleme.data.probleme} initiales={reponses.data?.reponses} flash={flash}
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
  const [commentaires, setCommentaires] = useState(p.nbCommentaires ?? 0)
  const partage = usePartage(`/problemes/${p._id}`, p.titre)
  const estProbleme = p.type === 'PROBLEME'
  const quitter = useCallback(() => setParams({}, { replace: true }), [setParams])

  // Le contenu arrive après la navigation : le navigateur n'a pas pu suivre l'ancre lui-même
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  function commenter() {
    const section = document.getElementById(`commentaires-${p._id}`)
    section?.scrollIntoView({ block: 'center' })
    section?.querySelector('textarea')?.focus({ preventScroll: true })
  }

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
          {flash && <Alert tone="success">{flash}</Alert>}
          <article className="carte">
            <EnTete probleme={p}>
              <MenuPublication probleme={p} onCopier={partage.copier} annoncer={partage.annoncer} onSupprime={() => navigate('/', { replace: true, state: { flash: 'Publication supprimée' } })} />
            </EnTete>
            <div className="px-4 pt-3 pb-4">
              <h1 className="titre-publication">{p.titre}</h1>
              {(p.systeme || p.type === 'ARTICLE') && <p className="meta mt-1">{[p.type === 'ARTICLE' && tempsLecture(p.description), p.systeme].filter(Boolean).join(', ')}</p>}
              <Texte className="mt-3 text-corps leading-[1.6]">{p.description}</Texte>
              {p.tags.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5"><Tags tags={p.tags} /></div>}
            </div>
            {p.images.length > 0 && <div className="mb-3"><Galerie images={p.images} /></div>}
            <div className="px-4 empty:hidden [&>*]:mb-3">
              <Pieces pieces={p.pieces} />
              <OuvrirSalon probleme={p} />
              {estProbleme && p.statut !== 'RESOLU' && user && auteurId(p) === user.id && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface-2 px-4 py-3 text-sm max-md:[&>.btn]:w-full">
                  <span>Vous avez réglé le problème vous-même ?</span>
                  <button type="button" className="btn" onClick={() => setCloture(true)}>Clôturer ma demande</button>
                </div>
              )}
              {chronologie && <details className="group rounded-lg bg-surface-2 px-4 xl:hidden"><summary className="flex min-h-11 list-none items-center gap-2 text-sm font-medium [&::-webkit-details-marker]:hidden"><Icon name="attente" className="size-5 text-ink-2" />De la question à la solution<Icon name="chevron" className="ml-auto size-5 text-muted transition-transform group-open:rotate-180" /></summary><div className="pt-2 pb-3">{chronologie}</div></details>}
            </div>
            <Gestes probleme={p} commentaires={commentaires} onCommenter={commenter} onPartager={partage.partager} />
            <div className="border-t border-line p-4"><Commentaires cible="Probleme" cibleId={p._id} ouvert principal={!estProbleme} onCompte={setCommentaires} /></div>
          </article>
          {estProbleme && (erreurReponses || <Reponses probleme={p} reponses={reponses} onReponses={setReponses} onSuivi={suivre} />)}
          <div className="lg:hidden"><Similaires id={p._id} /></div>
        </Page>
      </div>
      <Annonce message={partage.annonce} />
      {cloture && (
        <ConfirmDialog titre="Clôturer votre demande ?" action="Clôturer" neutre onClose={() => setCloture(false)}
          onConfirm={async () => { suivre((await cloturerProbleme(p._id)).probleme); setP((avant) => ({ ...avant, salon: null })); setCloture(false) }}>
          <p>Elle passera en « Résolu » et ne recevra plus de réponses.{p.salon && " Son salon d'aide sera fermé."}</p>
        </ConfirmDialog>
      )}
    </>
  )
}
