/** Un salon ouvert, dans la liste : le sujet, qui y travaille, où en est la solution, le temps restant. */
import { Link } from 'react-router-dom'
import type { Salon } from '../../types'
import { compter, duree, extrait, ilYA, minutesEntre } from '../../utils/format'
import { Visages } from '../Contexte'
import { Icon } from '../Icon'
import { GlypheTechno } from '../Pictos'
import { Membre } from '../ui'

const tempsRestant = (fin: string) => duree(minutesEntre(new Date().toISOString(), fin))

export default function CarteSalon({ salon: s, dedans }: { salon: Salon; dedans: boolean }) {
  const presents = s.participants.filter((p) => p.present).length
  const techno = s.probleme.tags[0]
  return (
    <article className="carte flex flex-col p-4">
      <div className="flex items-center gap-3">
        <GlypheTechno nom={techno ?? 'aide'} className="size-11" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{techno ?? 'Entraide'}</p>
          <p className="meta truncate">actif {ilYA(s.updatedAt)}</p>
        </div>
        {presents > 0 && <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-fond px-2.5 py-1 text-meta font-medium whitespace-nowrap text-ok"><span aria-hidden="true" className="size-2 rounded-full bg-ok motion-safe:animate-pulse" />{compter(presents, 'présent')}</span>}
      </div>
      <h2 className="titre-carte mt-3"><Link to={`/salons/${s._id}`} className="hover:text-accent">{s.probleme.titre}</Link></h2>
      {typeof s.probleme.auteur !== 'string' && <p className="meta mt-1 flex items-center gap-1">Question de <Membre auteur={s.probleme.auteur} role={false} /></p>}
      <p className="mt-2.5 line-clamp-3 break-words text-ink-2">{extrait(s.probleme.description)}</p>
      {s.document.contenu && (
        <p className="mt-3 flex gap-2 rounded-lg bg-surface-2 px-3 py-2 text-sm">
          <Icon name="fichier" className="mt-px size-[18px] text-p-violet" /><span className="line-clamp-2 min-w-0 break-words"><span className="font-medium">Solution en cours, version {s.document.version}. </span><span className="text-ink-2">{extrait(s.document.contenu)}</span></span>
        </p>
      )}
      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3">
          <span className="meta flex items-center gap-2"><Visages membres={s.participants.map((p) => p.user)} max={5} taille="sm" />{compter(s.participants.length, 'participant')}</span>
          <span className="meta inline-flex items-center gap-1.5" title="Chaque message prolonge le salon"><Icon name="attente" className="size-4" />se ferme dans {tempsRestant(s.expireLe)} sans activité</span>
          <Link to={`/salons/${s._id}`} aria-label={`${dedans ? 'Reprendre' : 'Entrer dans'} le salon « ${s.probleme.titre} »`} className={`btn ml-auto ${dedans ? '' : 'btn-plein'}`}>{dedans ? 'Reprendre' : 'Entrer'}</Link>
        </div>
      </div>
    </article>
  )
}
