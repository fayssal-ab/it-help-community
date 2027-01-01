/**
 * De la question à la résolution (BF08). L'écart entre deux étapes grandit avec le temps écoulé (échelle logarithmique) :
 * on voit d'un coup d'œil où le problème a attendu.
 */
import type { ReactNode } from 'react'
import type { Probleme, Reponse } from '../../types'
import { attente as attendDepuis, dateHeure, de, duree, minutesEntre } from '../../utils/format'
import { Icon } from '../Icon'
import { Avatar } from '../ui'

interface Etape { cle: string; date?: string; titre: ReactNode; noeud: ReactNode }

const nom = (r: Reponse) => (r.auteur ? `${r.auteur.prenom} ${r.auteur.nom}` : 'un ancien membre')
const ecart = (minutes: number) => Math.min(88, Math.round(14 + Math.log2(minutes + 1) * 6))

function etapesDe(p: Probleme, reponses: Reponse[]): Etape[] {
  const etapes: Etape[] = [{ cle: 'question', date: p.createdAt, titre: 'Question posée', noeud: <Rond classe="bg-p-corail"><Icon name="aide" className="size-5 [stroke-width:2.25]" /></Rond> }]
  for (const r of [...reponses].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    etapes.push({ cle: r._id, date: r.createdAt, noeud: <Avatar user={r.auteur} taille="sm" />, titre: <a href={`#reponse-${r._id}`} className="lien">Réponse {de(nom(r))}{nom(r)}</a> })
  }
  if (p.statut === 'RESOLU') {
    const solution = reponses.find((r) => r.estAcceptee)
    etapes.push({ cle: 'fin', date: p.resoluLe ?? undefined, noeud: <Rond classe="bg-ok"><Icon name="check" className="size-4 [stroke-width:3]" /></Rond>, titre: solution ? <>Solution {de(nom(solution))}{nom(solution)} retenue</> : 'Demande clôturée par son auteur' })
  }
  return etapes
}

export default function Chronologie({ probleme: p, reponses }: { probleme: Probleme; reponses: Reponse[] }) {
  const etapes = etapesDe(p, reponses)
  const enAttente = p.statut !== 'RESOLU'
  const derniere = etapes[etapes.length - 1]
  return (
    <>
      {p.resoluLe && <p className="mb-3 flex items-center gap-2 rounded-lg bg-ok-fond px-3 py-2 text-sm"><Icon name="attente" className="size-[18px] text-ok" /><span>Résolu en <b className="font-semibold">{duree(minutesEntre(p.createdAt, p.resoluLe))}</b></span></p>}
      <ol>
        {etapes.map((e, i) => {
          const suivante = etapes[i + 1]
          const attente = suivante?.date && e.date ? minutesEntre(e.date, suivante.date) : null
          return (
            <li key={e.cle} className="relative pl-10">
              {(suivante || enAttente) && <span aria-hidden="true" className={`absolute top-7 bottom-0 left-[13px] border-l-2 ${suivante ? 'border-line-2' : 'border-dashed border-line-2'}`} />}
              <span className="absolute top-0 left-0 flex">{e.noeud}</span>
              <p className="pt-0.5 text-sm leading-5 font-medium">{e.titre}</p>
              {e.date && <p className="meta"><time dateTime={e.date}>{dateHeure(e.date)}</time></p>}
              {suivante ? (
                <div className="relative flex items-center py-1.5" style={{ minHeight: ecart(attente ?? 0) }}>
                  {attente !== null && <span className="-ml-[37px] rounded-full bg-surface-2 px-2 py-0.5 text-note font-medium text-ink-2"><span className="sr-only">Étape suivante après </span>{duree(attente)}</span>}
                </div>
              ) : enAttente && <div className="h-6" />}
            </li>
          )
        })}
        {enAttente && derniere.date && (
          <li className="relative min-h-7 pl-10">
            <span aria-hidden="true" className="absolute top-0 left-0 grid size-7 place-items-center rounded-full border-2 border-dashed border-line-2 text-attente"><Icon name="attente" className="size-4" /></span>
            <p className="pt-0.5 text-sm leading-5">{reponses.length ? 'En attente d’une solution retenue' : 'En attente d’une réponse'}</p>
            <p className="meta">depuis {attendDepuis(derniere.date)}</p>
          </li>
        )}
      </ol>
    </>
  )
}

const Rond = ({ classe, children }: { classe: string; children: ReactNode }) => <span aria-hidden="true" className={`grid size-7 place-items-center rounded-full text-fond ${classe}`}>{children}</span>
