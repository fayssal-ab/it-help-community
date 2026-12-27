/** Réponses d'un problème et formulaire du Helper (BF05, BF08). */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { auteurId } from '../../api/problemes'
import { cheminReponses, repondre, type SuiviProbleme } from '../../api/reponses'
import { useAuth } from '../../auth/AuthContext'
import { useApi } from '../../hooks/useApi'
import type { Probleme, Reponse } from '../../types'
import { compter } from '../../utils/format'
import { Chargement, Erreur, Vide } from '../commun/etats'
import FormulaireTexte from '../commun/FormulaireTexte'
import { Alert } from '../ui'
import ReponseCard from './ReponseCard'

interface Props { probleme: Probleme; onSuivi: (suivi: SuiviProbleme) => void }

/** Même ordre que l'API : la réponse acceptée, puis les plus récentes. */
const trier = (liste: Reponse[]) =>
  [...liste].sort((a, b) => Number(b.estAcceptee) - Number(a.estAcceptee) || b.createdAt.localeCompare(a.createdAt))

export default function Reponses(props: Props) {
  const { data, error, loading, reload } = useApi<{ reponses: Reponse[] }>(cheminReponses(props.probleme._id))
  if (loading) return <Chargement />
  if (error || !data) return <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
  return <Liste {...props} initial={data.reponses} />
}

function Liste({ probleme: p, onSuivi, initial }: Props & { initial: Reponse[] }) {
  const { user } = useAuth()
  const [liste, setListe] = useState(initial)
  const peutRepondre = user?.role === 'Helper' || user?.role === 'Admin'

  function remplacer(reponse: Reponse, suivi?: SuiviProbleme) {
    setListe((l) => trier(l.map((r) => {
      if (r._id === reponse._id) return reponse
      return reponse.estAcceptee ? { ...r, estAcceptee: false } : r
    })))
    if (suivi) onSuivi(suivi)
  }

  return (
    <section aria-labelledby="titre-reponses" className="space-y-4">
      <h2 id="titre-reponses" className="text-[19px] font-extrabold tracking-tight">{compter(liste.length, 'réponse')}</h2>
      {liste.length === 0 && p.statut !== 'RESOLU' && <Vide titre="Pas encore de réponse">Un Helper proposera bientôt une solution.</Vide>}
      {liste.map((r) => (
        <ReponseCard key={r._id} reponse={r} peutAccepter={Boolean(user && auteurId(p) === user.id)} onChange={remplacer}
          onDeleted={(suivi) => { setListe((l) => l.filter((x) => x._id !== r._id)); if (suivi) onSuivi(suivi) }} />
      ))}
      {p.statut === 'RESOLU' ? <Alert tone="info">Ce problème est résolu : il ne reçoit plus de réponses.</Alert>
        : peutRepondre ? (
          <div className="card p-5">
            <FormulaireTexte label="Votre réponse" action="Publier la réponse" max={10000} lignes={6}
              placeholder="Expliquez la solution étape par étape…"
              onSubmit={async (contenu) => {
                const { reponse, probleme } = await repondre(p._id, contenu)
                setListe((l) => trier([reponse, ...l]))
                onSuivi(probleme)
              }} />
          </div>
        ) : !user && (
          <Alert tone="info">
            <Link to="/connexion" state={{ from: `/problemes/${p._id}` }} className="font-semibold underline">Connectez-vous</Link> pour commenter ou proposer une réponse.
          </Alert>
        )}
    </section>
  )
}
