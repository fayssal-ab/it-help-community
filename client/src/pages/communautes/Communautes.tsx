import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CHEMIN_COMMUNAUTES } from '../../api/social'
import { useAuth } from '../../auth/AuthContext'
import BoutonSuivre from '../../components/BoutonSuivre'
import { ChampLoupe } from '../../components/commun/ChampRecherche'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { DiscussionsRecentes, MembresEnLigne } from '../../components/Contexte'
import Page from '../../components/Page'
import { Couverture, Embleme } from '../../components/Pictos'
import { EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Communaute } from '../../types'
import { compter, normaliser } from '../../utils/format'

export default function Communautes() {
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<{ communautes: Communaute[] }>(CHEMIN_COMMUNAUTES)
  const [filtre, setFiltre] = useState('')
  const [miennes, setMiennes] = useState(false)
  useTitre('Communautés')

  const rejointe = (c: Communaute) => Boolean(user?.communautes.includes(c._id))
  const toutes = data?.communautes ?? []
  const visibles = toutes.filter((c) => (!miennes || rejointe(c)) && normaliser(`${c.libelle} ${c.description}`).includes(normaliser(filtre)))
  return (
    <Page large aside={<><DiscussionsRecentes /><MembresEnLigne /></>}>
      <EnTetePage titre="Communautés" picto="communautes" action={<ChampLoupe type="search" aria-label="Filtrer les communautés" placeholder="Filtrer" className="w-full sm:w-56" value={filtre} onChange={setFiltre} />}>
        Celles que vous rejoignez alimentent votre fil « Pour vous ».
      </EnTetePage>
      {loading ? <Chargement grille />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : toutes.length === 0 ? <Vide titre="Aucune communauté" illustration="fil">Un administrateur peut en créer depuis la page Catégories.</Vide>
        : (
          <>
            {user && (
              <div role="group" aria-label="Afficher" className="carte onglets border-0">
                <button type="button" className="onglet" aria-pressed={!miennes} onClick={() => setMiennes(false)}>Toutes <span className="text-muted">{toutes.length}</span></button>
                <button type="button" className="onglet" aria-pressed={miennes} onClick={() => setMiennes(true)}>Rejointes <span className="text-muted">{toutes.filter(rejointe).length}</span></button>
              </div>
            )}
            {visibles.length === 0 ? <Vide titre={filtre ? `Aucune communauté ne contient « ${filtre} »` : "Vous n'avez rejoint aucune communauté"} illustration="recherche" /> : (
              <ul className="grid gap-4 max-md:gap-px md:grid-cols-2">
                {visibles.map((c) => <Carte key={c._id} communaute={c} onChange={reload} />)}
              </ul>
            )}
          </>
        )}
    </Page>
  )
}

function Carte({ communaute: c, onChange }: { communaute: Communaute; onChange: () => void }) {
  return (
    <li className="carte group relative flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-menu">
      <Couverture graine={c.libelle} className="h-20 w-full max-md:hidden" />
      <div className="flex flex-1 flex-col px-4 pb-4 max-md:grid max-md:grid-cols-[3rem_minmax(0,1fr)_auto] max-md:items-center max-md:gap-x-3 max-[22.5rem]:gap-x-2 max-[22.5rem]:px-3 max-md:py-3">
        <Embleme cerne nom={c.libelle} className="relative -mt-8 size-16 max-md:row-span-3 max-md:mt-0 max-md:size-12 transition-transform duration-200 motion-safe:group-hover:-translate-y-1" />
        {/* Le lien du titre couvre la carte ; le bouton reste au-dessus */}
        <h2 className="titre-carte mt-2.5 max-md:col-start-2 max-md:mt-0 max-[22.5rem]:text-bloc"><Link to={`/communautes/${c._id}`} className="after:absolute after:inset-0">{c.libelle}</Link></h2>
        {c.description && <p className="text-sm break-words text-ink-2 max-md:col-start-2 max-md:line-clamp-2">{c.description}</p>}
        <p className="meta mt-1.5 max-md:col-start-2 max-md:mt-0 max-md:truncate">{compter(c.membres, 'membre')} · {compter(c.publications, 'publication')}{c.cetteSemaine > 0 && <span className="max-md:hidden"> · {c.cetteSemaine} cette semaine</span>}</p>
        <div className="relative z-10 mt-auto grid pt-4 max-md:col-start-3 max-md:row-span-3 max-md:row-start-1 max-md:mt-0 max-md:pt-0 max-md:[&_svg]:hidden max-[22.5rem]:[&_.btn]:px-2.5"><BoutonSuivre large communaute={c._id} nom={c.libelle} onChange={onChange} /></div>
      </div>
    </li>
  )
}
