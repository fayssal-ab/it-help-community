/** Ce qu'un membre dit de lui, en bref à côté de son activité ou en entier dans son onglet. */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CHEMIN_COMMUNAUTES } from '../../api/social'
import { useApi } from '../../hooks/useApi'
import type { Communaute, Utilisateur } from '../../types'
import { compter, dateFr } from '../../utils/format'
import { Icon, type IconName } from '../Icon'
import { Embleme } from '../Pictos'
import Tags from '../problemes/Tags'

const Fait = ({ icon, children }: { icon: IconName; children: ReactNode }) => <li className="flex items-center gap-2.5 text-sm"><Icon name={icon} className="size-5 text-muted" /><span className="min-w-0 break-words">{children}</span></li>

function Faits({ user: u, soi }: { user: Utilisateur; soi: boolean }) {
  return (
    <ul className="space-y-2.5">
      <Fait icon="calendrier">Membre depuis le {dateFr(u.createdAt)}</Fait>
      {u.nbreReponses > 0 && <Fait icon="reponse">{compter(u.nbreReponses, 'réponse')} au total</Fait>}
      {soi && u.email && <Fait icon="profil">{u.email}, visible de vous seul</Fait>}
    </ul>
  )
}

export function EnBref({ user: u, soi }: { user: Utilisateur; soi: boolean }) {
  return (
    <section aria-labelledby="titre-bref" className="carte space-y-4 p-4">
      <h2 id="titre-bref" className="titre-section">En bref</h2>
      {u.bio && <p className="break-words whitespace-pre-line">{u.bio}</p>}
      <Faits user={u} soi={soi} />
      {u.specialites.length > 0 && <div className="flex flex-wrap gap-1.5"><Tags tags={u.specialites} /></div>}
    </section>
  )
}

export default function APropos({ user: u, soi }: { user: Utilisateur; soi: boolean }) {
  const communautes = useApi<{ communautes: Communaute[] }>(CHEMIN_COMMUNAUTES).data?.communautes.filter((c) => u.communautes.includes(c._id)) ?? []
  const aCompleter = soi && <Link to="?onglet=modifier" className="lien">Ajouter</Link>
  return (
    <div className="carte divide-y divide-line px-4 sm:px-6">
      <Partie titre="Présentation">{u.bio ? <p className="max-w-2xl break-words whitespace-pre-line">{u.bio}</p> : aCompleter || <Rien />}</Partie>
      <Partie titre="Informations"><Faits user={u} soi={soi} /></Partie>
      <Partie titre="Spécialités">{u.specialites.length ? <div className="flex flex-wrap gap-1.5"><Tags tags={u.specialites} /></div> : aCompleter || <Rien />}</Partie>
      <Partie titre="Technologies suivies">{u.interets.length ? <div className="flex flex-wrap gap-1.5"><Tags tags={u.interets} /></div> : aCompleter || <Rien />}</Partie>
      <Partie titre="Communautés">
        {communautes.length ? (
          <ul className="grid gap-1 sm:grid-cols-2">
            {communautes.map((c) => (
              <li key={c._id}>
                <Link to={`/communautes/${c._id}`} className="-mx-2 flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-surface-2">
                  <Embleme nom={c.libelle} className="size-10" />
                  <span className="min-w-0"><span className="block truncate font-medium">{c.libelle}</span><span className="meta">{compter(c.membres, 'membre')}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        ) : u.communautes.length ? <p className="meta">Chargement…</p> : soi ? <Link to="/communautes" className="lien">Rejoindre une communauté</Link> : <Rien />}
      </Partie>
    </div>
  )
}

const Rien = () => <p className="text-muted">Non renseigné</p>

function Partie({ titre, children }: { titre: string; children: ReactNode }) {
  return <section className="grid gap-x-8 gap-y-2 py-5 md:grid-cols-[12rem_minmax(0,1fr)]"><h2 className="titre-section">{titre}</h2><div className="min-w-0">{children}</div></section>
}
