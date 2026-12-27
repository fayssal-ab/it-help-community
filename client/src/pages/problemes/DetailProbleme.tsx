import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { cheminProbleme } from '../../api/problemes'
import type { SuiviProbleme } from '../../api/reponses'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur } from '../../components/commun/etats'
import Galerie from '../../components/problemes/Galerie'
import { Icon } from '../../components/Icon'
import EnTetePost from '../../components/problemes/EnTetePost'
import InfosProbleme from '../../components/problemes/InfosProbleme'
import Tags from '../../components/problemes/Tags'
import { peutGerer } from '../../utils/problemes'
import SupprimerProbleme from '../../components/problemes/SupprimerProbleme'
import Commentaires from '../../components/reponses/Commentaires'
import Reponses from '../../components/reponses/Reponses'
import SuiviDemande from '../../components/reponses/SuiviDemande'
import { Alert } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useFlash } from '../../hooks/useFlash'
import type { Probleme } from '../../types'

export default function DetailProbleme() {
  const { id = '' } = useParams()
  const { data, error, loading, reload } = useApi<{ probleme: Probleme }>(cheminProbleme(id))
  const flash = useFlash()
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link to="/problemes" className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-text"><Icon name="arrow" className="size-4 rotate-180" />Fil des problèmes</Link>
      {flash && <Alert tone="success">{flash}</Alert>}
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : <Detail key={data.probleme._id} probleme={data.probleme} />}
    </div>
  )
}

function Detail({ probleme }: { probleme: Probleme }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  // Partie 3 : le statut et le nombre de réponses changent sur place (relire le problème compterait une vue de plus)
  const [p, setP] = useState(probleme)
  const suivre = ({ statut, nbReponses }: SuiviProbleme) => setP((avant) => ({ ...avant, statut, nbReponses }))
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_280px]">
      <div className="min-w-0 space-y-6">
        <article className="card space-y-5 p-6">
          <EnTetePost probleme={p} />
          <div>
            <h1 className="text-[26px] leading-tight font-extrabold tracking-tight break-words">{p.titre}</h1>
            <p className="mt-3 text-[15px] leading-relaxed break-words whitespace-pre-wrap">{p.description}</p>
          </div>
          <Galerie images={p.images} />
          {p.tags.length > 0 && <div className="flex flex-wrap gap-1.5"><Tags tags={p.tags} /></div>}
          {peutGerer(user, p) && (
            <div className="flex flex-wrap gap-2 border-t border-line pt-5">
              <Link to={`/problemes/${p._id}/modifier`} className="btn"><Icon name="edit" className="size-4" />Modifier</Link>
              <SupprimerProbleme probleme={p} onDeleted={() => navigate('/problemes', { replace: true, state: { flash: 'Problème supprimé' } })} />
            </div>
          )}
          <div className="border-t border-line pt-5"><Commentaires cible="Probleme" cibleId={p._id} /></div>
        </article>
        <Reponses probleme={p} onSuivi={suivre} />
      </div>
      <div className="space-y-6">
        <SuiviDemande probleme={p} onSuivi={suivre} />
        <InfosProbleme probleme={p} />
      </div>
    </div>
  )
}
