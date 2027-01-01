/** Blocs de la colonne de droite. Chacun disparaît quand il n'a rien à dire. */
import { Link } from 'react-router-dom'
import { CHEMIN_A_LA_UNE, CHEMIN_TECHNOLOGIES, cheminProblemes, cheminSimilaires } from '../api/problemes'
import { CHEMIN_SALONS } from '../api/salons'
import { CHEMIN_COMMUNAUTES, CHEMIN_PRESENCE } from '../api/social'
import { useAuth } from '../auth/AuthContext'
import { useApi } from '../hooks/useApi'
import type { Communaute, MembrePresent, Pagination, Probleme, Salon, Technologie } from '../types'
import { attente, compter, ilYA } from '../utils/format'
import BoutonSuivre from './BoutonSuivre'
import { Icon } from './Icon'
import { Bloc } from './Page'
import { Embleme } from './Pictos'
import { Nature } from './problemes/Etat'
import { Avatar, RoleBadge } from './ui'

const TITRE = 'text-sm font-medium break-words hover:text-accent'

export function SalonsOuverts() {
  const salons = useApi<{ salons: Salon[] }>(CHEMIN_SALONS, 60_000).data?.salons ?? []
  if (!salons.length) return null
  return (
    <Bloc titre="Salons d'aide ouverts" action={<Link to="/salons" className="lien text-meta">Tous</Link>}>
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

export function Visages({ membres, max = 4, taille = 'xs' }: { membres: MembrePresent[] | Salon['participants'][number]['user'][]; max?: number; taille?: 'xs' | 'sm' }) {
  return <span aria-hidden="true" className="flex -space-x-1.5">{membres.slice(0, max).map((m) => <span key={m._id} className="flex rounded-full ring-2 ring-fond"><Avatar user={m} taille={taille} /></span>)}</span>
}

export function ProblemeDuJour() {
  const p = useApi<{ probleme: Probleme | null }>(CHEMIN_A_LA_UNE).data?.probleme
  if (!p) return null
  return (
    <Bloc titre="À résoudre aujourd'hui">
      <Link to={`/problemes/${p._id}`} className="group flex items-start gap-3">
        <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-lg text-fond ${p.statut === 'RESOLU' ? 'bg-ok' : 'bg-p-corail'}`}><Icon name={p.statut === 'RESOLU' ? 'check' : 'attente'} className="size-5" /></span>
        <span className="min-w-0"><span className="block text-sm leading-5 font-medium break-words group-hover:underline">{p.titre}</span><span className="meta mt-0.5 block">{p.statut === 'RESOLU' ? "Résolu aujourd'hui" : `Attend une solution depuis ${attente(p.createdAt)}`}</span></span>
      </Link>
    </Bloc>
  )
}

export function DiscussionsRecentes() {
  const liste = useApi<{ problemes: Probleme[]; pagination: Pagination }>(cheminProblemes({ type: 'DISCUSSION' })).data?.problemes ?? []
  if (!liste.length) return null
  return (
    <Bloc titre="Discussions en cours" action={<Link to="/?fil=recents&type=DISCUSSION" className="lien text-meta">Toutes</Link>}>
      <ul className="space-y-3">
        {liste.slice(0, 3).map((p) => (
          <li key={p._id} className="flex items-start gap-3">
            <Avatar user={typeof p.auteur === 'string' ? null : p.auteur} taille="sm" />
            <div className="min-w-0"><Link to={`/problemes/${p._id}`} className={`${TITRE} block leading-5`}>{p.titre}</Link><p className="meta">{compter(p.nbCommentaires ?? 0, 'commentaire')}</p></div>
          </li>
        ))}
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
  const liste = [...(data?.communautes ?? [])].sort((a, b) => b.cetteSemaine - a.cetteSemaine || b.publications - a.publications).slice(0, 3)
  if (!liste.length) return null
  return (
    <Bloc titre="Communautés actives" action={<Link to="/communautes" className="lien text-meta">Toutes</Link>}>
      <ul className="space-y-3">
        {liste.map((c) => (
          <li key={c._id} className="flex items-center gap-3">
            <Embleme nom={c.libelle} />
            <div className="min-w-0 flex-1"><Link to={`/communautes/${c._id}`} className={`${TITRE} block truncate`}>{c.libelle}</Link><p className="meta truncate">{c.cetteSemaine ? `${c.cetteSemaine} cette semaine` : compter(c.membres, 'membre')}</p></div>
            <BoutonSuivre communaute={c._id} nom={c.libelle} onChange={reload} />
          </li>
        ))}
      </ul>
    </Bloc>
  )
}

/** Les technologies les plus présentes dans les publications. */
export function TechnologiesActives() {
  const technologies = useApi<{ technologies: Technologie[] }>(CHEMIN_TECHNOLOGIES).data?.technologies ?? []
  if (!technologies.length) return null
  const liste = [...technologies].sort((a, b) => b.total - a.total || a.nom.localeCompare(b.nom)).slice(0, 8)
  return (
    <Bloc titre="Technologies" action={<Link to="/technologies" className="lien text-meta">Index</Link>}>
      <ul className="flex flex-wrap gap-2">
        {liste.map((t) => (
          <li key={t.nom} className="max-w-full">
            <Link to={`/recherche?tag=${encodeURIComponent(t.nom)}`} aria-label={`${t.nom}, ${compter(t.total, 'publication')}`} className="flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 font-mono text-code transition-colors hover:bg-accent-fond hover:text-accent">
              <span className="truncate">{t.nom}</span><span className="text-muted tabular-nums">{t.total}</span>
            </Link>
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
      <ul className="-mx-2 -mb-2">
        {data.membres.slice(0, 8).map((m) => (
          <li key={m._id}>
            <Link to={`/membres/${m._id}`} className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm transition-colors hover:bg-surface-2">
              <span className="flex"><Avatar user={m} enLigne={m.enLigne} /></span>
              <span className="flex min-w-0 flex-1 items-center gap-1.5"><span className="truncate font-medium">{m.prenom} {m.nom}</span><RoleBadge role={m.role} /></span>
              <span className={m.enLigne ? 'sr-only' : 'meta whitespace-nowrap'}>{m.enLigne ? 'en ligne' : ilYA(m.vuLe)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Bloc>
  )
}

/** Les salons ouverts sont déjà en haut du fil. */
export function ContexteFil() {
  return <><ProblemeDuJour /><DiscussionsRecentes /><CommunautesActives /><TechnologiesActives /><MembresEnLigne /></>
}
