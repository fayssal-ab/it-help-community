/** En-tête d'un profil : couverture, photo, identité, chiffres et onglets. */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Contribution, Utilisateur } from '../../types'
import { Couverture } from '../Pictos'
import { Avatar } from '../ui'
import { BoutonPhoto } from './PhotoProfil'

const ROLES = { User: 'Membre', Helper: 'Helper', Admin: 'Administrateur' }
export type Onglet = 'activite' | 'a-propos' | 'modifier'
const ONGLETS: { cle: Onglet; label: string }[] = [
  { cle: 'activite', label: 'Activité' },
  { cle: 'a-propos', label: 'À propos' },
  { cle: 'modifier', label: 'Modifier' },
]

interface Props { user: Utilisateur; soi: boolean; onglet: Onglet; contributions?: Contribution[]; action?: ReactNode }

export default function FicheMembre({ user: u, soi, onglet, contributions, action }: Props) {
  return (
    <header className="carte overflow-hidden">
      <Couverture graine={u.id} className="h-32 w-full sm:h-52" />
      <div className="px-4 sm:px-6">
        <div className="flex flex-col gap-x-5 sm:flex-row sm:items-end">
          {/* Avatar à l'échelle du profil, plus grand que les tailles de la liste */}
          <div className="relative -mt-14 size-[7.5rem] shrink-0 rounded-full bg-fond p-1 sm:-mt-10 sm:size-[9.5rem] [&_img]:size-28 sm:[&_img]:size-36 [&>span>span]:size-28 [&>span>span]:text-4xl sm:[&>span>span]:size-36 sm:[&>span>span]:text-5xl">
            <Avatar user={u} taille="lg" />
            {soi ? <BoutonPhoto /> : u.enLigne && <i aria-hidden="true" className="absolute right-3 bottom-3 size-5 rounded-full bg-ok ring-4 ring-fond" />}
          </div>
          <div className="flex min-w-0 flex-1 flex-wrap items-end justify-between gap-x-6 gap-y-3 pt-3 sm:pb-4">
            <div className="min-w-0">
              <h1 className="titre-affiche">{u.prenom} {u.nom}</h1>
              <p className="text-ink-2">
                {ROLES[u.role]}{u.specialites.length > 0 && <> en {u.specialites.slice(0, 3).join(', ')}</>}
                {u.enLigne && !soi && <span className="font-medium text-ok"> · En ligne</span>}
              </p>
            </div>
            {action}
          </div>
        </div>
        <Chiffres contributions={contributions} />
        <nav aria-label="Parties du profil" className="onglets border-b-0 px-0">
          {ONGLETS.filter((o) => soi || o.cle !== 'modifier').map((o) => (
            <Link key={o.cle} to={o.cle === 'activite' ? '?' : `?onglet=${o.cle}`} preventScrollReset className="onglet" aria-current={onglet === o.cle ? 'page' : undefined}>{o.label}</Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

/** Ce que le membre a fait depuis un an : la période couverte par l'API. */
function Chiffres({ contributions }: { contributions?: Contribution[] }) {
  const nombre = (nature: Contribution['nature']) => contributions?.filter((c) => c.nature === nature).length
  const chiffres = [
    { nom: 'Publications', valeur: nombre('PUBLICATION') },
    { nom: 'Réponses', valeur: nombre('REPONSE') },
    { nom: 'Solutions', valeur: contributions?.filter((c) => c.acceptee).length },
    { nom: 'Commentaires', valeur: nombre('COMMENTAIRE') },
  ]
  return (
    <dl aria-label="Depuis un an" className="mt-4 grid grid-cols-4 border-y border-line py-3 sm:mt-1 sm:flex sm:gap-10">
      {chiffres.map((c) => (
        <div key={c.nom} className="flex min-w-0 flex-col-reverse max-sm:items-center">
          <dt className="truncate text-note text-muted sm:text-meta">{c.nom}</dt>
          <dd className="titre-carte tabular-nums">{c.valeur ?? '…'}</dd>
        </div>
      ))}
      <p className="meta ml-auto self-end max-sm:hidden">depuis un an</p>
    </dl>
  )
}
