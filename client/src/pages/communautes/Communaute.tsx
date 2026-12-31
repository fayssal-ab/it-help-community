import { Link, useParams } from 'react-router-dom'
import { CHEMIN_COMMUNAUTES } from '../../api/social'
import BoutonSuivre from '../../components/BoutonSuivre'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { CommunautesActives, SalonsOuverts } from '../../components/Contexte'
import { Icon, type IconName } from '../../components/Icon'
import Page, { Bloc } from '../../components/Page'
import { Couverture, Embleme } from '../../components/Pictos'
import ListeProblemes from '../../components/problemes/ListeProblemes'
import { useApi } from '../../hooks/useApi'
import { useFiltres } from '../../hooks/useFiltres'
import { useTitre } from '../../hooks/useTitre'
import type { Communaute as Donnees } from '../../types'
import { compter } from '../../utils/format'
import { TYPES } from '../../utils/problemes'

export default function Communaute() {
  const { id = '' } = useParams()
  const { data, error, loading, reload } = useApi<{ communautes: Donnees[] }>(CHEMIN_COMMUNAUTES)
  const { filtres: { type, page }, changer, allerPage } = useFiltres()
  const c = data?.communautes.find((x) => x._id === id)
  useTitre(c?.libelle ?? 'Communauté')
  if (loading) return <Page><Chargement /></Page>
  if (error || !data) return <Page><Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} /></Page>
  if (!c) return <Page><Vide titre="Cette communauté n'existe pas" illustration="introuvable"><Link to="/communautes" className="btn mt-3">Voir les communautés</Link></Vide></Page>
  return (
    <Page aside={<><APropos communaute={c} /><SalonsOuverts /><CommunautesActives /></>}>
      <header className="carte overflow-hidden">
        <Couverture graine={c.libelle} className="h-32 w-full sm:h-44" />
        <div className="px-4 pb-4 sm:px-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Embleme cerne nom={c.libelle} className="relative -mt-12 size-24 sm:-mt-14 sm:size-28" />
            <div className="flex gap-2">
              <BoutonSuivre large communaute={c._id} nom={c.libelle} onChange={reload} />
              <Link to="/problemes/nouveau" className="btn btn-plein"><Icon name="crayon" />Publier</Link>
            </div>
          </div>
          <h1 className="titre-page mt-3">{c.libelle}</h1>
          <p className="text-sm text-ink-2 xl:hidden">{c.description}</p>
          <p className="meta mt-0.5">{compter(c.membres, 'membre')} · {compter(c.publications, 'publication')}</p>
        </div>
        <div role="group" aria-label="Filtrer par nature" className="onglets border-t border-b-0">
          {[{ value: '', pluriel: 'Tout' }, ...TYPES].map((t) => <button key={t.value} type="button" className="onglet py-3" aria-pressed={type === t.value} onClick={() => changer({ type: t.value })}>{t.pluriel}</button>)}
        </div>
      </header>
      <ListeProblemes key={id} filtres={{ categorie: id, type, page }} onPage={allerPage} vide={type ? 'Aucune publication de cette nature' : 'Rien n’a encore été publié ici'} />
    </Page>
  )
}

function APropos({ communaute: c }: { communaute: Donnees }) {
  const faits: [IconName, string][] = [
    ['communautes', compter(c.membres, 'membre')],
    ['article', compter(c.publications, 'publication')],
    ['calendrier', c.cetteSemaine ? `${compter(c.cetteSemaine, 'nouvelle')} cette semaine` : 'Rien de nouveau cette semaine'],
  ]
  return (
    <Bloc titre="À propos">
      {c.description && <p className="mb-3 text-sm break-words text-ink-2">{c.description}</p>}
      <ul className="space-y-2.5 text-sm">{faits.map(([icon, texte]) => <li key={icon} className="flex items-center gap-3"><Icon name={icon} className="size-5 text-muted" />{texte}</li>)}</ul>
    </Bloc>
  )
}
