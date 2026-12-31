/**
 * De la question à la résolution (BF08). L'écart entre deux étapes grandit avec le temps écoulé (échelle logarithmique) :
 * on voit d'un coup d'œil où le problème a attendu.
 */
import type { ReactNode } from 'react'
import type { Probleme, Reponse, StatutProbleme } from '../../types'
import { attente as attendDepuis, dateHeure, de, duree, minutesEntre } from '../../utils/format'
import { Signe } from '../problemes/Etat'

interface Etape { cle: string; date?: string; titre: ReactNode; signe: StatutProbleme }

const nom = (r: Reponse) => (r.auteur ? `${r.auteur.prenom} ${r.auteur.nom}` : 'un ancien membre')
const ecart = (minutes: number) => Math.min(88, Math.round(14 + Math.log2(minutes + 1) * 6))

function etapesDe(p: Probleme, reponses: Reponse[]): Etape[] {
  const etapes: Etape[] = [{ cle: 'question', date: p.createdAt, titre: 'Question posée', signe: 'OUVERT' }]
  for (const r of [...reponses].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    etapes.push({ cle: r._id, date: r.createdAt, signe: 'EN_COURS', titre: <a href={`#reponse-${r._id}`} className="lien">Réponse {de(nom(r))}{nom(r)}</a> })
  }
  if (p.statut === 'RESOLU') {
    const solution = reponses.find((r) => r.estAcceptee)
    etapes.push({ cle: 'fin', date: p.resoluLe ?? undefined, signe: 'RESOLU', titre: solution ? <>Solution {de(nom(solution))}{nom(solution)} retenue</> : 'Demande clôturée par son auteur' })
  }
  return etapes
}

export default function Chronologie({ probleme: p, reponses }: { probleme: Probleme; reponses: Reponse[] }) {
  const etapes = etapesDe(p, reponses)
  const enAttente = p.statut !== 'RESOLU'
  const derniere = etapes[etapes.length - 1]
  return (
    <ol>
        {etapes.map((e, i) => {
          const suivante = etapes[i + 1]
          const attente = suivante?.date && e.date ? minutesEntre(e.date, suivante.date) : null
          return (
            <li key={e.cle} className="relative pl-6">
              <span className="absolute top-[3px] left-0"><Signe statut={e.signe} /></span>
              {(suivante || enAttente) && <span aria-hidden="true" className={`absolute top-5 bottom-[-1px] left-[6.5px] border-l ${suivante ? 'border-line' : 'border-dashed border-muted'}`} />}
              <p className="text-sm leading-5">{e.titre}</p>
              {e.date && <p className="meta"><time dateTime={e.date}>{dateHeure(e.date)}</time></p>}
              {suivante && <p className="meta flex items-center text-ink" style={{ minHeight: ecart(attente ?? 0) }}>{attente !== null && `+ ${duree(attente)}`}</p>}
              {!suivante && enAttente && <div className="h-6" />}
            </li>
          )
        })}
        {enAttente && derniere.date && (
          <li className="relative pl-6">
            <span aria-hidden="true" className="absolute top-[3px] left-0 size-3.5 rounded-full border border-dashed border-muted" />
            <p className="text-sm leading-5 text-muted">{reponses.length ? 'En attente d’une solution retenue' : 'En attente d’une réponse'}</p>
            <p className="meta">depuis {attendDepuis(derniere.date)}</p>
          </li>
        )}
      </ol>
  )
}
