/**
 * Un an de contributions, sur trois lignes : publications, réponses, commentaires.
 * Un trait par jour actif ; sa hauteur suit le nombre de contributions du jour. Le vert marque une solution retenue.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../../hooks/useApi'
import type { Contribution } from '../../types'
import { compter, dateFr } from '../../utils/format'
import { libelleType } from '../../utils/problemes'
import { Chargement, Erreur } from '../commun/etats'

const LIGNES: { nature: Contribution['nature']; label: string }[] = [
  { nature: 'PUBLICATION', label: 'Publications' },
  { nature: 'REPONSE', label: 'Réponses' },
  { nature: 'COMMENTAIRE', label: 'Commentaires' },
]
const JOUR = 86_400_000
const APERCU = 8

export default function Registre({ id }: { id: string }) {
  const { data, error, loading, reload } = useApi<{ contributions: Contribution[] }>(`/utilisateurs/${encodeURIComponent(id)}/contributions`)
  if (loading) return <Chargement />
  if (error || !data) return <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
  return <Contenu contributions={data.contributions} />
}

function Contenu({ contributions }: { contributions: Contribution[] }) {
  const [tout, setTout] = useState(false)
  // Fin de la frise : demain à minuit, pour que les contributions du jour soient visibles
  const [fin] = useState(() => new Date().setHours(24, 0, 0, 0))
  const debut = fin - 365 * JOUR
  const position = (t: number) => `${((t - debut) / (fin - debut)) * 100}%`

  const mois = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(fin)
    return new Date(d.getFullYear(), d.getMonth() - 11 + i, 1)
  }).filter((d) => d.getTime() >= debut && d.getTime() < fin - 15 * JOUR) // sinon le nom du mois sort de la frise

  return (
    <section aria-labelledby="titre-registre" className="px-4 py-5">
      <h2 id="titre-registre" className="titre-section">Contributions depuis un an</h2>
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
              <span className="self-end text-[13px] leading-none sm:text-sm">{l.label} <span className="font-mono text-[12px] text-muted">{liste.length}</span></span>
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
      {contributions.some((c) => c.acceptee) && <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-2"><span aria-hidden="true" className="h-4 w-[3px] bg-ok" />Jour où une réponse retenue comme solution a été publiée</p>}

      {contributions.length === 0 ? <p className="mt-4 text-ink-2">Aucune contribution sur cette période.</p> : (
        <>
          <ul className="mt-5 border-b border-line">
            {(tout ? contributions : contributions.slice(0, APERCU)).map((c) => (
              <li key={c._id} className="grid gap-x-8 border-t border-line py-2 text-sm md:grid-cols-[8.5rem_minmax(0,1fr)]">
                <span className="text-sm text-muted">{c.nature === 'PUBLICATION' ? libelleType(c.type ?? 'PROBLEME') : c.nature === 'COMMENTAIRE' ? 'Commentaire' : c.acceptee ? <span className="font-medium text-ink">Solution</span> : 'Réponse'}</span>
                <span className="flex flex-wrap items-baseline justify-between gap-x-6">
                  <Link to={`/problemes/${c.probleme}`} className="min-w-0 break-words hover:text-accent">{c.titre}</Link>
                  <time className="meta" dateTime={c.date}>{dateFr(c.date)}</time>
                </span>
              </li>
            ))}
          </ul>
          {contributions.length > APERCU && <button type="button" className="action mt-4" aria-expanded={tout} onClick={() => setTout(!tout)}>{tout ? 'Réduire la liste' : `Voir les ${compter(contributions.length, 'contribution')}`}</button>}
        </>
      )}
    </section>
  )
}
