/** Réponses d'un problème et formulaire du Helper (BF05, BF08). La liste appartient à la page : la chronologie la lit aussi. */
import { Link } from 'react-router-dom'
import { auteurId } from '../../api/problemes'
import { repondre, type SuiviProbleme } from '../../api/reponses'
import { useAuth } from '../../auth/AuthContext'
import type { Probleme, Reponse } from '../../types'
import { compter } from '../../utils/format'
import { Vide } from '../commun/etats'
import { Avatar } from '../ui'
import EditeurReponse from './EditeurReponse'
import ReponseCard from './ReponseCard'

interface Props {
  probleme: Probleme
  reponses: Reponse[]
  onReponses: (maj: (liste: Reponse[]) => Reponse[]) => void
  onSuivi: (suivi: SuiviProbleme) => void
}

/** Même ordre que l'API : la réponse acceptée, puis les plus récentes. */
const trier = (liste: Reponse[]) =>
  [...liste].sort((a, b) => Number(b.estAcceptee) - Number(a.estAcceptee) || b.createdAt.localeCompare(a.createdAt))

export default function Reponses({ probleme: p, reponses, onReponses, onSuivi }: Props) {
  const { user } = useAuth()
  const peutRepondre = user?.role === 'Helper' || user?.role === 'Admin'
  const solution = reponses.find((r) => r.estAcceptee)
  const autres = reponses.filter((r) => !r.estAcceptee)

  function remplacer(reponse: Reponse, suivi?: SuiviProbleme) {
    onReponses((l) => trier(l.map((r) => {
      if (r._id === reponse._id) return { ...r, ...reponse }
      return reponse.estAcceptee ? { ...r, estAcceptee: false } : r
    })))
    if (suivi) onSuivi(suivi)
  }

  const carte = (r: Reponse) => (
    <ReponseCard key={r._id} reponse={r} peutAccepter={Boolean(user && auteurId(p) === user.id)} onChange={remplacer}
      onDeleted={(suivi) => { onReponses((l) => l.filter((x) => x._id !== r._id)); if (suivi) onSuivi(suivi) }} />
  )

  return (
    <section id="reponses" aria-labelledby="titre-reponses" className="scroll-mt-20 space-y-4 max-md:space-y-2">
      <h2 id="titre-reponses" className="titre-carte px-4 max-md:pt-2 md:px-1">{reponses.length ? compter(reponses.length, 'réponse') : 'Réponses'}</h2>
      {reponses.length === 0 && p.statut !== 'RESOLU' && <Vide titre="Pas encore de réponse" illustration="reponses">Ce problème figure dans <Link to="/sans-reponse" className="lien">Sans réponse</Link>, où les Helpers le verront.</Vide>}
      {solution && carte(solution)}
      {autres.map(carte)}
      {p.statut !== 'RESOLU' && user && peutRepondre ? (
        <div id="repondre" className="carte flex scroll-mt-20 gap-3 p-4">
          <span className="max-sm:hidden"><Avatar user={user} /></span>
          <div className="min-w-0 flex-1">
            <EditeurReponse label="Votre réponse" action="Publier la réponse" placeholder="La cause probable, les étapes, et comment vérifier que c'est réglé."
              onSubmit={async (contenu) => {
                const { reponse, probleme } = await repondre(p._id, contenu)
                onReponses((l) => trier([reponse, ...l]))
                onSuivi(probleme)
              }} />
          </div>
        </div>
      ) : (
        <p className="carte px-4 py-3 text-sm text-ink-2">
          {p.statut === 'RESOLU' ? 'Ce problème est résolu et ne reçoit plus de réponses.'
            : user ? 'Les réponses sont réservées aux Helpers. Vous pouvez aider en commentaire.'
            : <><Link to="/connexion" state={{ from: `/problemes/${p._id}` }} className="lien font-medium">Connectez-vous</Link> pour commenter ou proposer une réponse.</>}
        </p>
      )}
    </section>
  )
}
