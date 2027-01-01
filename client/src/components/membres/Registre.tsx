/**
 * Un an de contributions, sur trois lignes : publications, réponses, commentaires.
 * Un trait par jour actif ; sa hauteur suit le nombre de contributions du jour. Le vert marque une solution retenue.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Contribution } from '../../types'
import { dateFr, dateHeure } from '../../utils/format'
import { libelleType } from '../../utils/problemes'
import { Vide } from '../commun/etats'
import { Icon, type IconName } from '../Icon'

const LIGNES: { nature: Contribution['nature']; label: string }[] = [
  { nature: 'PUBLICATION', label: 'Publications' },
  { nature: 'REPONSE', label: 'Réponses' },
  { nature: 'COMMENTAIRE', label: 'Commentaires' },
]
const JOUR = 86_400_000
const APERCU = 12

export default function Registre({ contributions, soi }: { contributions: Contribution[]; soi: boolean }) {
  // Fin de la frise : demain à minuit, pour que les contributions du jour soient visibles
  const [fin] = useState(() => new Date().setHours(24, 0, 0, 0))
  const debut = fin - 365 * JOUR
  const position = (t: number) => `${((t - debut) / (fin - debut)) * 100}%`

  const mois = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(fin)
    return new Date(d.getFullYear(), d.getMonth() - 11 + i, 1)
  }).filter((d) => d.getTime() >= debut && d.getTime() < fin - 15 * JOUR) // sinon le nom du mois sort de la frise

  if (!contributions.length) {
    return <Vide illustration="fil" titre="Aucune contribution depuis un an">{soi && <Link to="/problemes/nouveau" className="lien">Publier une question ou un article</Link>}</Vide>
  }
  return (
    <>
    <section aria-labelledby="titre-registre" className="carte p-4 sm:p-5">
      <h2 id="titre-registre" className="titre-section">Un an de contributions</h2>
      <div role="img" aria-label={`Frise sur un an : ${LIGNES.map((l) => `${l.label.toLowerCase()} ${contributions.filter((c) => c.nature === l.nature).length}`).join(', ')}. Le détail suit dans la liste.`}
        className="mt-4 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-x-8">
        {LIGNES.map((l) => {
          const liste = contributions.filter((c) => c.nature === l.nature)
          const jours = new Map<number, Contribution[]>()
          for (const c of liste) {
            const jour = new Date(c.date).setHours(0, 0, 0, 0)
            jours.set(jour, [...(jours.get(jour) ?? []), c])
          }
          return (
            <div key={l.nature} className="contents">
              <span className="self-end text-meta leading-none sm:text-sm">{l.label} <span className="font-mono text-note text-muted">{liste.length}</span></span>
              <div className="relative h-10 border-b border-line">
                {[...jours].map(([jour, cs]) => (
                  <span key={jour} title={`${dateFr(new Date(jour).toISOString())} : ${cs.map((c) => c.titre).join(' ; ')}`}
                    className="absolute bottom-0 flex w-3 -translate-x-1/2 items-end justify-center" style={{ left: position(jour + JOUR / 2), height: '100%' }}>
                    <span className={`w-[3px] ${cs.some((c) => c.acceptee) ? 'bg-ok' : 'bg-accent-plein'}`} style={{ height: Math.min(38, 10 + cs.length * 6) }} />
                  </span>
                ))}
              </div>
            </div>
          )
        })}
        <div className="relative col-start-2 h-6">
          {mois.map((m, i) => <span key={m.getTime()} className={`meta absolute top-1 ${i % 3 ? 'hidden lg:inline' : ''}`} style={{ left: position(m.getTime()) }}>{m.toLocaleDateString('fr-FR', { month: 'short' })}</span>)}
        </div>
      </div>
      {contributions.some((c) => c.acceptee) && <p className="mt-3 flex items-center gap-2 text-meta text-ink-2"><span aria-hidden="true" className="h-4 w-[3px] bg-ok" />Jour où une réponse retenue comme solution a été publiée</p>}
    </section>
    <Activite contributions={contributions} />
    </>
  )
}

function apparence(c: Contribution): { icon: IconName; couleur: string; label: string } {
  if (c.nature === 'COMMENTAIRE') return { icon: 'commentaire', couleur: 'text-p-nuit', label: 'A commenté' }
  if (c.nature === 'REPONSE') return c.acceptee ? { icon: 'check', couleur: 'text-ok', label: 'A trouvé la solution' } : { icon: 'reponse', couleur: 'text-p-bleu', label: 'A répondu' }
  const type = c.type ?? 'PROBLEME'
  return { icon: ({ PROBLEME: 'question', DISCUSSION: 'discussion', ARTICLE: 'article', PROJET: 'projet' } as const)[type], couleur: 'text-p-violet', label: `${libelleType(type)} publié${type === 'DISCUSSION' ? 'e' : ''}` }
}
const moisDe = (iso: string) => { const m = new Date(iso).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); return m[0].toUpperCase() + m.slice(1) }

function Activite({ contributions }: { contributions: Contribution[] }) {
  const [nature, setNature] = useState<Contribution['nature'] | null>(null)
  const [max, setMax] = useState(APERCU)
  const liste = nature ? contributions.filter((c) => c.nature === nature) : contributions
  const visibles = liste.slice(0, max)
  return (
    <section aria-labelledby="titre-activite" className="carte p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id="titre-activite" className="titre-section">Activité</h2>
        <div role="group" aria-label="Nature des contributions" className="-mx-1 flex flex-wrap">
          {[{ nature: null, label: 'Tout' }, ...LIGNES].map((l) => (
            <button key={l.label} type="button" aria-pressed={nature === l.nature} onClick={() => { setNature(l.nature); setMax(APERCU) }}
              className="min-h-8 rounded-full px-2.5 text-meta font-medium text-ink-2 transition-colors hover:bg-surface-2 aria-pressed:bg-accent-fond aria-pressed:text-accent max-md:min-h-11">{l.label}</button>
          ))}
        </div>
      </div>
      {liste.length === 0 && <p className="mt-4 text-ink-2">Rien de ce type depuis un an.</p>}
      <ol className="mt-3">
        {visibles.map((c, i) => {
          const { icon, couleur, label } = apparence(c)
          const nouveauMois = i === 0 || moisDe(visibles[i - 1].date) !== moisDe(c.date)
          return (
            <li key={c._id}>
              {nouveauMois && <h3 className={`meta font-medium ${i ? 'pt-4' : ''} pb-2`}>{moisDe(c.date)}</h3>}
              <div className="relative flex gap-3 pb-4">
                {i < visibles.length - 1 && moisDe(visibles[i + 1].date) === moisDe(c.date) && <span aria-hidden="true" className="absolute top-9 bottom-0 left-[17px] w-px bg-line" />}
                <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full bg-surface-2 ${couleur}`}><Icon name={icon} /></span>
                <div className="min-w-0 flex-1">
                  <p className="meta">{label}, <time dateTime={c.date}>{dateHeure(c.date)}</time></p>
                  <Link to={`/problemes/${c.probleme}${c.nature === 'REPONSE' ? `#reponse-${c._id}` : ''}`} className="font-medium break-words hover:text-accent">{c.titre}</Link>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
      {liste.length > max && <button type="button" className="btn w-full" onClick={() => setMax(max + 20)}>Voir plus</button>}
    </section>
  )
}
