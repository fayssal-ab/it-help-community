import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Probleme } from '../../types'
import { compter } from '../../utils/format'
import { Icon } from '../Icon'
import EnTetePost from './EnTetePost'
import ImagesPost from './ImagesPost'
import Tags from './Tags'

export default function ProblemeCard({ probleme: p, actions }: { probleme: Probleme; actions?: ReactNode }) {
  return (
    <article className="card group relative overflow-hidden shadow-[0_1px_2px_rgba(15,18,34,.04)] transition duration-200 hover:-translate-y-0.5 hover:border-muted-2 hover:shadow-[0_12px_28px_-12px_rgba(15,18,34,.22)]">
      <div className="px-5 pt-5">
        <EnTetePost probleme={p} />
        <h2 className="mt-4 text-[19px] leading-snug font-extrabold tracking-tight break-words">
          {/* Le lien couvre tout le post ; tags et actions restent cliquables au-dessus */}
          <Link to={`/problemes/${p._id}`} className="after:absolute after:inset-0 after:rounded-[14px]">{p.titre}</Link>
        </h2>
        <p className="mt-1.5 line-clamp-3 text-[14.5px] leading-relaxed break-words whitespace-pre-line text-[#3E4258]">{p.description}</p>
        {p.tags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5"><Tags tags={p.tags} /></div>}
      </div>
      <ImagesPost images={p.images} />
      <footer className={`flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3.5 text-[13px] font-medium text-muted ${p.images.length ? '' : 'mt-4 border-t border-line'}`}>
        <span className="inline-flex items-center gap-1.5"><Icon name="msg" className="size-4" />{compter(p.nbReponses, 'réponse')}</span>
        <span className="inline-flex items-center gap-1.5"><Icon name="eye" className="size-4" />{compter(p.vues, 'vue')}</span>
        {actions
          ? <div className="relative z-10 ml-auto flex flex-wrap gap-2">{actions}</div>
          : <span aria-hidden="true" className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-lime-bg px-3 py-1.5 font-semibold text-ink transition group-hover:bg-lime">Voir le post<Icon name="arrow" className="size-4" /></span>}
      </footer>
    </article>
  )
}
