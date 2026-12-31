import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cheminProblemes } from '../api/problemes'
import { useApi } from '../hooks/useApi'
import { useTitre } from '../hooks/useTitre'
import type { Pagination, Probleme } from '../types'
import { ilYA } from '../utils/format'
import { MenuAffichage } from './cadre/Affichage'
import { Illustration } from './Pictos'
import { Nature } from './problemes/Etat'
import { Avatar, Logo, Membre } from './ui'

/** Inscription et connexion : la communauté à gauche, avec ce qui s'y dit en ce moment, le formulaire à droite. */
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  useTitre(title)
  const recents = useApi<{ problemes: Probleme[]; pagination: Pagination }>(cheminProblemes({})).data?.problemes.slice(0, 3) ?? []
  return (
    <div className="flex min-h-dvh flex-col max-md:bg-fond">
      <header className="flex h-14 items-center justify-between gap-3 bg-fond px-3 max-md:mt-[env(safe-area-inset-top)] md:shadow-carte sm:px-5">
        <Logo />
        <div className="flex items-center gap-2"><Link to="/" className="btn max-sm:hidden">Parcourir sans compte</Link><MenuAffichage /></div>
      </header>
      <main className="mx-auto grid w-full max-w-[70rem] flex-1 items-center gap-x-16 py-6 max-md:py-0 md:px-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:py-10">
        <section aria-label="La communauté" className="hidden lg:block">
          <div className="flex items-center gap-8">
            <Illustration name="bienvenue" className="h-64 w-auto shrink-0" />
            <p className="titre-affiche text-balance">Posez une question informatique, partagez ce que vous savez, résolvez à plusieurs.</p>
          </div>
          {recents.length > 0 && (
            <div className="carte mt-6 p-4">
              <h2 className="titre-section mb-2">En ce moment</h2>
              <ul className="divide-y divide-line">
                {recents.map((p) => (
                  <li key={p._id} className="flex gap-3 py-3 last:pb-0">
                    <Avatar user={typeof p.auteur === 'string' ? null : p.auteur} taille="md" />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="flex flex-wrap items-center gap-x-1.5"><Membre auteur={p.auteur} /><span className="meta">{ilYA(p.createdAt)}</span></p>
                      <Link to={`/problemes/${p._id}`} className="line-clamp-1 break-words hover:text-accent">{p.titre}</Link>
                    </div>
                    <Nature probleme={p} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        <section className="carte mx-auto w-full max-w-[26rem] p-5 max-md:pt-1 max-md:shadow-none max-lg:self-start md:p-7">
          <Illustration name="bienvenue" className="mx-auto mb-4 h-28 max-md:mb-3 max-md:h-24 w-auto lg:hidden" />
          <h1 className="titre-page">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-ink-2">{subtitle}</p>
          {children}
          <Link to="/" className="btn mt-3 w-full sm:hidden">Parcourir sans compte</Link>
        </section>
      </main>
    </div>
  )
}
