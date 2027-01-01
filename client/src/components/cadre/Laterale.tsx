import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import type { Communaute } from '../../types'
import { compter } from '../../utils/format'
import { Icon } from '../Icon'
import { Embleme, Picto } from '../Pictos'
import { Avatar } from '../ui'
import { estActif, liensDe } from './liens'

const VISIBLES = 5
const LIGNE = 'flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-corps leading-5 transition-colors duration-150'
const etat = (actif: boolean) => (actif ? 'bg-fond font-semibold shadow-carte' : 'font-medium hover:bg-line/70')

/** Navigation de gauche, reprise telle quelle dans le volet des petits écrans. */
export default function Laterale({ communautes, salons }: { communautes: Communaute[]; salons: number }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [tout, setTout] = useState(false)
  const siennes = communautes.filter((c) => user?.communautes.includes(c._id))
  const lien = (to: string) => ({ to, className: `${LIGNE} ${etat(estActif(to, pathname))}`, 'aria-current': estActif(to, pathname) ? 'page' as const : undefined })

  return (
    <>
      <nav aria-label="Navigation principale" className="space-y-0.5">
        {user && (
          <Link {...lien('/profil')}>
            <span className="grid size-8 place-items-center [&>*]:self-center"><Avatar user={user} taille="md" /></span>
            <span className="truncate">{user.prenom} {user.nom}</span>
          </Link>
        )}
        {liensDe(user).map((l) => (
          <Link key={l.to} {...lien(l.to)}>
            <Picto name={l.picto} className="size-8" />{l.label}
            {l.to === '/salons' && salons > 0 && <span className="ml-auto text-meta font-medium text-accent">{compter(salons, 'ouvert')}</span>}
          </Link>
        ))}
      </nav>
      {siennes.length > 0 && (
        <nav aria-labelledby="vos-communautes" className="mt-3 space-y-0.5 border-t border-line-2 pt-3">
          <h2 id="vos-communautes" className="titre-section px-2 pb-1 text-ink-2">Vos communautés</h2>
          {siennes.slice(0, tout ? undefined : VISIBLES).map((c) => (
            <Link key={c._id} {...lien(`/communautes/${c._id}`)}>
              <Embleme nom={c.libelle} className="size-8" />
              <span className="min-w-0 py-1"><span className="block truncate">{c.libelle}</span>{c.cetteSemaine > 0 && <span className="block truncate text-note leading-4 font-normal text-muted">{compter(c.cetteSemaine, 'publication')} cette semaine</span>}</span>
            </Link>
          ))}
          {siennes.length > VISIBLES && (
            <button type="button" className={`${LIGNE} ${etat(false)}`} aria-expanded={tout} onClick={() => setTout(!tout)}>
              <span className="grid size-8 place-items-center rounded-full bg-line"><Icon name="chevron" className={`size-5 transition-transform duration-200 ${tout ? 'rotate-180' : ''}`} /></span>{tout ? 'Voir moins' : 'Voir plus'}
            </button>
          )}
        </nav>
      )}
    </>
  )
}
