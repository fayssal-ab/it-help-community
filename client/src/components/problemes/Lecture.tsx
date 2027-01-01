/** Mode lecture : le texte seul, dans l'ordre utile — la question, la solution, le reste. */
import { useEffect } from 'react'
import type { Probleme, Reponse } from '../../types'
import { dateFr, tempsLecture } from '../../utils/format'
import Commentaires from '../reponses/Commentaires'
import { Icon } from '../Icon'
import Texte from '../Texte'
import { Membre } from '../ui'
import Galerie from './Galerie'
import Pieces from './Pieces'

export default function Lecture({ probleme: p, reponses, onQuitter }: { probleme: Probleme; reponses: Reponse[]; onQuitter: () => void }) {
  useEffect(() => {
    window.scrollTo(0, 0)
    const quitter = (e: KeyboardEvent) => { if (e.key === 'Escape') onQuitter() }
    window.addEventListener('keydown', quitter)
    return () => window.removeEventListener('keydown', quitter)
  }, [onQuitter])

  const total = [p.description, ...reponses.map((r) => r.contenu)].join(' ')
  return (
    <div className="px-0 py-4 sm:px-4"><div className="carte mx-auto max-w-[46rem] px-5 py-6 sm:px-12 sm:py-8">
      <div className="flex items-center justify-between gap-4 pb-8">
        <button type="button" className="btn" onClick={onQuitter}><Icon name="x" className="size-4" />Quitter la lecture</button>
        <span className="text-sm text-muted">{tempsLecture(total)}</span>
      </div>
      <article className="space-y-9 text-bloc leading-[1.7]">
        <header>
          <h1 className="titre-affiche text-balance">{p.titre}</h1>
          <p className="mt-3 text-sm text-ink-2"><Membre auteur={p.auteur} />, le {dateFr(p.createdAt)}</p>
        </header>
        <Texte>{p.description}</Texte>
        <Galerie images={p.images} />
        <Pieces pieces={p.pieces} />
        {reponses.map((r) => (
          <section key={r._id} className="border-t border-line pt-6">
            <h2 className="titre-publication mb-4">{r.estAcceptee ? 'La solution' : 'Une autre réponse'}<span className="block pt-1 font-sans text-sm font-normal tracking-normal text-ink-2"><Membre auteur={r.auteur} />, le {dateFr(r.createdAt)}</span></h2>
            <Texte>{r.contenu}</Texte>
          </section>
        ))}
        <Commentaires cible="Probleme" cibleId={p._id} lecture principal />
      </article>
    </div></div>
  )
}
