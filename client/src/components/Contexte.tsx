/** Blocs de la colonne de droite. Chacun disparaît quand il n'a rien à dire. */
import { Link } from 'react-router-dom'
import { CHEMIN_A_LA_UNE, cheminProblemes, cheminSimilaires } from '../api/problemes'
import { CHEMIN_SALONS } from '../api/salons'
import { CHEMIN_COMMUNAUTES, CHEMIN_PRESENCE } from '../api/social'
import { useAuth } from '../auth/AuthContext'
import { useApi } from '../hooks/useApi'
import type { Communaute, MembrePresent, Pagination, Probleme, Salon } from '../types'
import { attente, compter, ilYA } from '../utils/format'
import BoutonSuivre from './BoutonSuivre'
import { Bloc } from './Page'
import { Nature } from './problemes/Etat'
import { Avatar, Membre } from './ui'

const TITRE = 'text-sm font-medium break-words hover:text-accent'

export function SalonsOuverts() {
  const salons = useApi<{ salons: Salon[] }>(CHEMIN_SALONS, 60_000).data?.salons ?? []
  if (!salons.length) return null
  return (
    <Bloc titre="Salons d'aide ouverts" action={<Link to="/salons" className="lien text-[13px]">Tous</Link>}>
      <ul className="space-y-3">
        {salons.slice(0, 3).map((s) => (
          <li key={s._id}>
            <Link to={`/salons/${s._id}`} className={TITRE}>{s.probleme.titre}</Link>
            <p className="meta mt-1 flex items-center gap-2"><Visages membres={s.participants.map((p) => p.user)} />{compter(s.participants.length, 'participant')}</p>
          </li>
        ))}
      </ul>
    </Bloc>
  )
}

export function Visages({ membres, max = 4 }: { membres: MembrePresent[] | Salon['participants'][number]['user'][]; max?: number }) {
  return <span aria-hidden="true" className="flex -space-x-1.5">{membres.slice(0, max).map((m) => <span key={m._id} className="rounded-full ring-2 ring-fond"><Avatar user={m} taille="xs" /></span>)}</span>
}

export function ProblemeDuJour() {
  const p = useApi<{ probleme: Probleme | null }>(CHEMIN_A_LA_UNE).data?.probleme
  if (!p) return null
  return (
    <Bloc titre="À résoudre aujourd'hui">
      <Link to={`/problemes/${p._id}`} className={TITRE}>{p.titre}</Link>
      <p className="meta mt-1">{p.statut === 'RESOLU' ? "Résolu aujourd'hui" : `Attend une solution depuis ${attente(p.createdAt)}`}</p>
    </Bloc>
  )
}

export function DiscussionsRecentes() {
  const liste = useApi<{ problemes: Probleme[]; pagination: Pagination }>(cheminProblemes({ type: 'DISCUSSION' })).data?.problemes ?? []
  if (!liste.length) return null
  return (
    <Bloc titre="Discussions en cours" action={<Link to="/?fil=recents&type=DISCUSSION" className="lien text-[13px]">Toutes</Link>}>
      <ul className="space-y-3">
        {liste.slice(0, 3).map((p) => <li key={p._id}><Link to={`/problemes/${p._id}`} className={TITRE}>{p.titre}</Link><p className="meta">{compter(p.nbCommentaires ?? 0, 'commentaire')}</p></li>)}
      </ul>
    </Bloc>
  )
}

export function Similaires({ id }: { id: string }) {
  const liste = useApi<{ problemes: Pick<Probleme, '_id' | 'titre' | 'type' | 'statut' | 'nbReponses'>[] }>(cheminSimilaires(id)).data?.problemes ?? []
  if (!liste.length) return null
  return (
    <Bloc titre="Sur le même sujet">
      <ul className="space-y-3">{liste.map((p) => <li key={p._id}><Link to={`/problemes/${p._id}`} className={TITRE}>{p.titre}</Link><p><Nature probleme={{ ...p, urgent: false }} /></p></li>)}</ul>
    </Bloc>
  )
}

export function CommunautesActives() {
  const { data, reload } = useApi<{ communautes: Communaute[] }>(CHEMIN_COMMUNAUTES)
  const liste = [...(data?.communautes ?? [])].sort((a, b) => b.cetteSemaine - a.cetteSemaine || b.publications - a.publications).slice(0, 4)
  if (!liste.length) return null
  return (
    <Bloc titre="Communautés actives" action={<Link to="/communautes" className="lien text-[13px]">Toutes</Link>}>
      <ul className="space-y-2.5">
        {liste.map((c) => (
          <li key={c._id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1"><Link to={`/communautes/${c._id}`} className={`${TITRE} block truncate`}>{c.libelle}</Link><p className="meta truncate">{c.cetteSemaine ? `${compter(c.cetteSemaine, 'publication')} cette semaine` : compter(c.membres, 'membre')}</p></div>
            <BoutonSuivre communaute={c._id} nom={c.libelle} onChange={reload} />
          </li>
        ))}
      </ul>
    </Bloc>
  )
}

/** Présence réelle : actif dans les cinq dernières minutes. Les autres portent l'heure de leur dernier passage. */
export function MembresEnLigne() {
  const { user } = useAuth()
  const { data } = useApi<{ total: number; membres: MembrePresent[] }>(user ? CHEMIN_PRESENCE : null, 60_000)
  if (!data?.membres.length) return null
  return (
    <Bloc titre="Membres" action={<span className="meta">{data.total} en ligne</span>}>
      <ul className="space-y-2.5">
        {data.membres.slice(0, 6).map((m) => (
          <li key={m._id} className="flex items-center gap-2.5 text-sm">
            <Avatar user={m} taille="sm" enLigne={m.enLigne} />
            <Membre auteur={m} className="flex-1" />
            <span className="meta whitespace-nowrap">{m.enLigne ? 'en ligne' : ilYA(m.vuLe)}</span>
          </li>
        ))}
      </ul>
    </Bloc>
  )
}

export function ContexteFil() {
  return <><SalonsOuverts /><ProblemeDuJour /><DiscussionsRecentes /><CommunautesActives /><MembresEnLigne /></>
}
