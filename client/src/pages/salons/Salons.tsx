import { Link } from 'react-router-dom'
import { CHEMIN_SALONS } from '../../api/salons'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { MembresEnLigne } from '../../components/Contexte'
import { Icon } from '../../components/Icon'
import Page, { Bloc } from '../../components/Page'
import CarteSalon from '../../components/salons/CarteSalon'
import { EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Salon } from '../../types'

const ETAPES = [
  { icon: 'salon', fond: 'bg-p-corail', texte: "L'auteur d'un problème, ou un Helper, ouvre un salon depuis la question." },
  { icon: 'code', fond: 'bg-p-violet', texte: 'Les membres y échangent des messages et du code, et rédigent la solution dans un document commun.' },
  { icon: 'check', fond: 'bg-ok', texte: 'Un Helper publie cette solution comme réponse. Le salon se ferme, son contenu reste lisible.' },
] as const

export default function Salons() {
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<{ salons: Salon[] }>(CHEMIN_SALONS, 30_000)
  useTitre("Salons d'aide")
  return (
    <Page aside={<>
      <Bloc titre="Comment ça marche">
        <ol className="space-y-3 text-sm text-ink-2">
          {ETAPES.map((e) => <li key={e.texte} className="flex gap-3"><span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-fond ${e.fond}`}><Icon name={e.icon} className="size-4" /></span><span>{e.texte}</span></li>)}
        </ol>
        <p className="meta mt-3">Sans activité pendant 24 heures, un salon se ferme seul.</p>
      </Bloc>
      <MembresEnLigne />
    </>}>
      <EnTetePage titre="Salons d'aide">Des questions difficiles, travaillées à plusieurs en ce moment.</EnTetePage>
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.salons.length === 0 ? <Vide illustration="salon" titre="Aucun salon ouvert">Ouvrez-en un depuis une question <Link to="/sans-reponse" className="lien">sans réponse</Link>.</Vide>
        : (
          <ul className="space-y-4 max-md:space-y-2">{data.salons.map((s) => <li key={s._id}><CarteSalon salon={s} dedans={s.participants.some((p) => p.user._id === user?.id)} /></li>)}</ul>
        )}
    </Page>
  )
}
