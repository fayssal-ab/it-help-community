import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cheminProblemes } from '../api/problemes'
import { useApi } from '../hooks/useApi'
import { useTitre } from '../hooks/useTitre'
import type { Pagination, Probleme } from '../types'
import { ilYA } from '../utils/format'
import { Nature } from './problemes/Etat'
import { Avatar, Logo, Membre } from './ui'

/** Inscription et connexion : le formulaire, et à côté ce qui se dit en ce moment dans la communauté. */
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  useTitre(title)
  const recents = useApi<{ problemes: Probleme[]; pagination: Pagination }>(cheminProblemes({})).data?.problemes.slice(0, 5) ?? []
  return (
    <div className="mx-auto max-w-[64rem]">
      <header className="flex h-14 items-center justify-between border-b border-line px-4"><Logo /><Link to="/" className="action">Parcourir sans compte</Link></header>
      <main className="grid lg:grid-cols-[25rem_minmax(0,1fr)]">
        <section className="border-line px-4 py-8 lg:min-h-[calc(100dvh-3.5rem)] lg:border-r lg:pr-8">
          <h1 className="titre-page">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-ink-2">{subtitle}</p>
          {children}
        </section>
        {recents.length > 0 && (
          <aside aria-labelledby="titre-recents" className="hidden px-8 py-8 lg:block">
            <h2 id="titre-recents" className="titre-section">En ce moment</h2>
            <ul>
              {recents.map((p) => (
                <li key={p._id} className="flex gap-3 border-b border-line py-3.5">
                  <Avatar user={typeof p.auteur === 'string' ? null : p.auteur} taille="sm" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="flex flex-wrap items-center gap-x-1.5"><Membre auteur={p.auteur} /><span className="meta">{ilYA(p.createdAt)}</span></p>
                    <Link to={`/problemes/${p._id}`} className="break-words hover:text-accent">{p.titre}</Link>
                  </div>
                  <Nature probleme={p} />
                </li>
              ))}
            </ul>
          </aside>
        )}
      </main>
    </div>
  )
}
