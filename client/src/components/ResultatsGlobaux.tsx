import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ResultatsRecherche } from '../types'
import { compter, extrait, ilYA } from '../utils/format'
import { CREER } from './cadre/liens'
import { Icon } from './Icon'
import { Nature } from './problemes/Etat'
import { Avatar, RoleBadge } from './ui'

export const LIGNE = 'flex w-full items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2'
const ROND = 'grid size-9 shrink-0 place-items-center self-start rounded-full'

interface Props {
  data: ResultatsRecherche
  max?: number
  /** Mot à faire ressortir */
  q?: string
  /** Un groupe par carte, sur la page de recherche */
  cartes?: boolean
}

export default function ResultatsGlobaux({ data, max = 10, q = '', cartes = false }: Props) {
  const { publications, solutions, technologies, membres } = data
  if (!publications.length && !solutions.length && !technologies.length && !membres.length) return <p className="px-2 py-2 text-sm text-ink-2">Aucun résultat. Essayez un seul mot du message d'erreur.</p>
  return (
    <div className={cartes ? 'space-y-4' : 'space-y-3'}>
      {technologies.length > 0 && (
        <Groupe titre="Technologies" carte={cartes}>
          <div className="flex flex-wrap gap-2 px-2 py-1">{technologies.slice(0, max * 2).map((t) => <Link key={t.nom} to={`/recherche?tag=${encodeURIComponent(t.nom)}`} className="tag !px-2.5 !py-1.5"><Surligne texte={t.nom} q={q} /> <span className="text-muted">{t.total}</span></Link>)}</div>
        </Groupe>
      )}
      {solutions.length > 0 && (
        <Groupe titre="Solutions" carte={cartes}>
          {solutions.slice(0, max).map((s) => (
            <Link key={s._id} to={`/problemes/${s.probleme._id}#reponse-${s._id}`} className={LIGNE}>
              <span className={`${ROND} bg-ok-fond text-ok`}><Icon name="check" className="size-5" /></span>
              <span className="min-w-0"><span className="block text-corps leading-5 font-medium break-words"><Surligne texte={s.probleme.titre} q={q} /></span><span className="mt-0.5 line-clamp-2 text-meta break-words text-ink-2"><Surligne texte={extrait(s.extrait)} q={q} /></span></span>
            </Link>
          ))}
        </Groupe>
      )}
      {publications.length > 0 && (
        <Groupe titre="Publications" carte={cartes}>
          {publications.slice(0, max).map((p) => {
            const nature = CREER.find((c) => c.type === p.type) ?? CREER[0]
            return (
              <Link key={p._id} to={`/problemes/${p._id}`} className={LIGNE}>
                <span className={`${ROND} ${nature.teinte}`}><Icon name={nature.icon} className="size-5" /></span>
                <span className="min-w-0"><span className="block text-corps leading-5 font-medium break-words"><Surligne texte={p.titre} q={q} /></span><span className="meta mt-0.5 flex flex-wrap items-center gap-x-2"><Nature probleme={{ ...p, urgent: false }} />{ilYA(p.createdAt)}</span></span>
              </Link>
            )
          })}
        </Groupe>
      )}
      {membres.length > 0 && (
        <Groupe titre="Membres" carte={cartes}>
          {membres.slice(0, max).map((m) => <Link key={m._id} to={`/membres/${m._id}`} className={LIGNE}><Avatar user={m} taille="md" /><span className="min-w-0"><span className="flex items-center gap-1.5 text-corps leading-5 font-medium"><Surligne texte={`${m.prenom} ${m.nom}`} q={q} /><RoleBadge role={m.role} /></span><span className="meta block truncate">{[m.specialites.join(', '), m.role !== 'User' && compter(m.nbreReponses, 'réponse')].filter(Boolean).join(' · ') || 'Membre'}</span></span></Link>)}
        </Groupe>
      )}
    </div>
  )
}

export const Groupe = ({ titre, action, carte = false, children }: { titre: string; action?: ReactNode; carte?: boolean; children: ReactNode }) => (
  <section className={carte ? 'carte p-2' : ''}>
    <div className="flex items-center justify-between gap-3 px-2 pt-1 pb-1"><h2 className={carte ? 'titre-section' : 'text-meta font-semibold text-ink-2'}>{titre}</h2>{action}</div>
    {children}
  </section>
)

function Surligne({ texte, q }: { texte: string; q: string }) {
  const i = q ? texte.toLowerCase().indexOf(q.toLowerCase()) : -1
  if (i < 0) return texte
  return <>{texte.slice(0, i)}<mark className="rounded-sm bg-accent-fond text-accent">{texte.slice(i, i + q.length)}</mark>{texte.slice(i + q.length)}</>
}
