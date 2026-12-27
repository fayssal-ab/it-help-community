/** Commentaires d'un problème ou d'une réponse (BF06). Lecture pour tous, écriture pour les membres. */
import { useState } from 'react'
import { cheminCommentaires, commenter, supprimerCommentaire } from '../../api/commentaires'
import { useAuth } from '../../auth/AuthContext'
import { useApi } from '../../hooks/useApi'
import type { CibleCommentaire, Commentaire } from '../../types'
import { compter, dateFr, ilYA } from '../../utils/format'
import ConfirmDialog from '../commun/ConfirmDialog'
import { Erreur } from '../commun/etats'
import FormulaireTexte from '../commun/FormulaireTexte'
import { Icon } from '../Icon'
import { RoleBadge } from '../ui'

interface Cible { cible: CibleCommentaire; cibleId: string }

export default function Commentaires({ cible, cibleId }: Cible) {
  const { data, error, loading, reload } = useApi<{ commentaires: Commentaire[] }>(cheminCommentaires(cible, cibleId))
  if (loading) return <p role="status" className="text-[13px] text-muted">Chargement des commentaires…</p>
  if (error || !data) return <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
  return <Fil cible={cible} cibleId={cibleId} initial={data.commentaires} />
}

function Fil({ cible, cibleId, initial }: Cible & { initial: Commentaire[] }) {
  const { user } = useAuth()
  const [liste, setListe] = useState(initial)
  const [ouvert, setOuvert] = useState(false)
  const [aSupprimer, setASupprimer] = useState<Commentaire | null>(null)

  return (
    <section aria-label="Commentaires" className="space-y-3">
      {liste.length > 0 && (
        <>
          <p className="text-xs font-semibold text-muted">{compter(liste.length, 'commentaire')}</p>
          <ul className="space-y-2.5 border-l-2 border-line pl-4">
            {liste.map((c) => (
              <li key={c._id} className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                    <b className="text-text">{c.auteur ? `${c.auteur.prenom} ${c.auteur.nom}` : 'Compte supprimé'}</b>
                    {c.auteur && <RoleBadge role={c.auteur.role} />}
                    <time dateTime={c.createdAt} title={dateFr(c.createdAt)}>{ilYA(c.createdAt)}</time>
                  </p>
                  <p className="mt-0.5 break-words whitespace-pre-wrap">{c.contenu}</p>
                </div>
                {user && (user.role === 'Admin' || c.auteur?._id === user.id) && (
                  <button type="button" className="rounded-lg p-1.5 text-muted hover:bg-coral-bg hover:text-[#C2361A]"
                    aria-label="Supprimer ce commentaire" title="Supprimer" onClick={() => setASupprimer(c)}>
                    <Icon name="trash" className="size-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {user && (ouvert
        ? <FormulaireTexte label="Votre commentaire" action="Commenter" max={2000} lignes={2} onCancel={() => setOuvert(false)}
            onSubmit={async (contenu) => {
              const { commentaire } = await commenter(cible, cibleId, contenu)
              setListe((l) => [...l, commentaire])
              setOuvert(false)
            }} />
        : <button type="button" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-text" onClick={() => setOuvert(true)}>
            <Icon name="msg" className="size-4" />Ajouter un commentaire
          </button>)}
      {aSupprimer && (
        <ConfirmDialog titre="Supprimer ce commentaire ?" action="Supprimer" onClose={() => setASupprimer(null)}
          onConfirm={async () => {
            await supprimerCommentaire(aSupprimer._id)
            setListe((l) => l.filter((c) => c._id !== aSupprimer._id))
            setASupprimer(null)
          }}>
          <p>Cette action est définitive.</p>
        </ConfirmDialog>
      )}
    </section>
  )
}
