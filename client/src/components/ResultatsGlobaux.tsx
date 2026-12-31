import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ResultatsRecherche } from '../types'
import { compter, extrait, ilYA } from '../utils/format'
import { Nature } from './problemes/Etat'
import { Avatar, RoleBadge } from './ui'

const LIGNE = 'block rounded-md px-2 py-2 hover:bg-surface-2 focus-visible:bg-surface-2'

export default function ResultatsGlobaux({ data, max = 10 }: { data: ResultatsRecherche; max?: number }) {
  const { publications, solutions, technologies, membres } = data
  if (!publications.length && !solutions.length && !technologies.length && !membres.length) return <p className="px-2 py-2 text-sm text-ink-2">Aucun résultat. Essayez un seul mot du message d'erreur.</p>
  return (
    <div className="space-y-4">
      {technologies.length > 0 && <Groupe titre="Technologies"><div className="flex flex-wrap gap-2 px-2">{technologies.slice(0, max * 2).map((t) => <Link key={t.nom} to={`/recherche?tag=${encodeURIComponent(t.nom)}`} className="tag">{t.nom} <span className="text-muted">{t.total}</span></Link>)}</div></Groupe>}
      {solutions.length > 0 && (
        <Groupe titre="Solutions">
          {solutions.slice(0, max).map((s) => <Link key={s._id} to={`/problemes/${s.probleme._id}#reponse-${s._id}`} className={LIGNE}><span className="block text-sm font-medium">{s.probleme.titre}</span><span className="line-clamp-2 text-[13px] text-ink-2">{extrait(s.extrait)}</span></Link>)}
        </Groupe>
      )}
      {publications.length > 0 && (
        <Groupe titre="Publications">
          {publications.slice(0, max).map((p) => <Link key={p._id} to={`/problemes/${p._id}`} className={LIGNE}><span className="block text-sm font-medium">{p.titre}</span><span className="meta flex flex-wrap items-center gap-x-2"><Nature probleme={{ ...p, urgent: false }} />{ilYA(p.createdAt)}</span></Link>)}
        </Groupe>
      )}
      {membres.length > 0 && (
        <Groupe titre="Membres">
          {membres.slice(0, max).map((m) => <Link key={m._id} to={`/membres/${m._id}`} className={`${LIGNE} !flex items-center gap-2.5`}><Avatar user={m} taille="sm" /><span className="min-w-0"><span className="flex items-center gap-1.5 text-sm font-medium">{m.prenom} {m.nom}<RoleBadge role={m.role} /></span><span className="meta block truncate">{[m.specialites.join(', '), m.role !== 'User' && compter(m.nbreReponses, 'réponse')].filter(Boolean).join(' · ')}</span></span></Link>)}
        </Groupe>
      )}
    </div>
  )
}

const Groupe = ({ titre, children }: { titre: string; children: ReactNode }) => <section><h2 className="px-2 pb-1 text-xs font-medium text-muted">{titre}</h2>{children}</section>
