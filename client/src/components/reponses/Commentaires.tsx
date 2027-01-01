/** Commentaires d'une publication ou d'une réponse (BF06). Lecture pour tous, écriture pour les membres. */
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cheminCommentaires, commenter, supprimerCommentaire } from '../../api/commentaires'
import { useAuth } from '../../auth/AuthContext'
import { useApi } from '../../hooks/useApi'
import type { CibleCommentaire, Commentaire } from '../../types'
import { compter, dateFr, ilYA } from '../../utils/format'
import ConfirmDialog from '../commun/ConfirmDialog'
import { Erreur } from '../commun/etats'
import Texte from '../Texte'
import { Avatar, Membre } from '../ui'
import SaisieCommentaire from './SaisieCommentaire'

interface Cible {
  cible: CibleCommentaire
  cibleId: string
  /** Mode lecture : ni formulaire ni suppression. */
  lecture?: boolean
  /** Discussions, articles, projets : les commentaires sont l'échange principal, pas une annotation. */
  principal?: boolean
  /** Le champ de saisie est affiché. */
  ouvert?: boolean
  /** Le champ prend le curseur en apparaissant. */
  focus?: boolean
  onCompte?: (total: number) => void
}

export default function Commentaires(props: Cible) {
  const { data, error, loading, reload } = useApi<{ commentaires: Commentaire[] }>(cheminCommentaires(props.cible, props.cibleId))
  if (loading) return <p role="status" className="meta">Chargement des commentaires…</p>
  if (error || !data) return <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
  return <Fil {...props} initial={data.commentaires} />
}

function Fil({ cible, cibleId, lecture = false, principal = false, ouvert = false, focus, onCompte, initial }: Cible & { initial: Commentaire[] }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [liste, setListe] = useState(initial)
  const [aSupprimer, setASupprimer] = useState<Commentaire | null>(null)
  const saisie = ouvert || principal
  if (liste.length === 0 && (lecture || !saisie)) return null

  function changer(suivante: Commentaire[]) {
    setListe(suivante)
    onCompte?.(suivante.length)
  }

  return (
    <section id={`commentaires-${cibleId}`} aria-label="Commentaires" className="space-y-3">
      {(principal || lecture) && <h2 className="titre-section">{liste.length ? compter(liste.length, 'commentaire') : 'Aucun commentaire'}</h2>}
      {liste.length > 0 && (
        <ul className="space-y-3">
          {liste.map((c) => (
            <li key={c._id} className="flex gap-2 text-sm">
              <span className="pt-0.5"><Avatar user={c.auteur} taille="sm" /></span>
              <div className="min-w-0 flex-1">
                <div className="w-fit max-w-full rounded-2xl rounded-tl-md bg-surface-2 px-3 py-2">
                  <Membre auteur={c.auteur} className="max-w-full text-meta" />
                  <Texte>{c.contenu}</Texte>
                </div>
                <p className="mt-0.5 flex items-center gap-3 px-3 text-meta text-muted">
                  <time dateTime={c.createdAt} title={dateFr(c.createdAt)}>{ilYA(c.createdAt)}</time>
                  {!lecture && user && (user.role === 'Admin' || c.auteur?._id === user.id) && (
                    <button type="button" className="cible font-medium hover:text-danger hover:underline" aria-label="Supprimer ce commentaire" onClick={() => setASupprimer(c)}>Supprimer</button>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {!lecture && saisie && (user ? (
        <div className="flex gap-2">
          <span className="pt-1.5"><Avatar user={user} taille="sm" /></span>
          <SaisieCommentaire focus={focus} onSubmit={async (contenu) => { const { commentaire } = await commenter(cible, cibleId, contenu); changer([...liste, commentaire]) }} />
        </div>
      ) : <p className="meta"><Link to="/connexion" state={{ from: pathname }} className="lien">Connectez-vous</Link> pour commenter.</p>)}
      {aSupprimer && (
        <ConfirmDialog titre="Supprimer ce commentaire ?" action="Supprimer" onClose={() => setASupprimer(null)}
          onConfirm={async () => {
            await supprimerCommentaire(aSupprimer._id)
            changer(liste.filter((c) => c._id !== aSupprimer._id))
            setASupprimer(null)
          }}>
          <p>Cette action est définitive.</p>
        </ConfirmDialog>
      )}
    </section>
  )
}
