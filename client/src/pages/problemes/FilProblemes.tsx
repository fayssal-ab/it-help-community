/** Accueil : le fil de la communauté. « Pour vous » suit les technologies et les communautés du membre. */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CHEMIN_TECHNOLOGIES } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import BoutonSuivre from '../../components/BoutonSuivre'
import { ContexteFil } from '../../components/Contexte'
import { Icon } from '../../components/Icon'
import Page from '../../components/Page'
import BandeSalons from '../../components/problemes/BandeSalons'
import Composeur from '../../components/problemes/Composeur'
import FeuilleFiltres from '../../components/problemes/FeuilleFiltres'
import ListeProblemes from '../../components/problemes/ListeProblemes'
import { Alert } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useFiltres } from '../../hooks/useFiltres'
import { useFlash } from '../../hooks/useFlash'
import { useTitre } from '../../hooks/useTitre'
import type { Technologie } from '../../types'
import { STATUTS, TYPES } from '../../utils/problemes'

const FILTRE = 'min-h-9 w-full min-w-0 appearance-none truncate rounded-full bg-surface-2 pr-8 pl-3.5 text-meta font-medium transition-colors hover:bg-line'

export default function FilProblemes() {
  const { user } = useAuth()
  const { filtres: { fil, type, statut, categorie, page }, changer, allerPage } = useFiltres()
  const flash = useFlash()
  useTitre('Accueil')

  const suit = Boolean(user && (user.interets.length || user.communautes.length || user.specialites.length))
  // Un lien « ?statut=RESOLU » sans type concerne forcément des problèmes
  const nature = type || (statut ? 'PROBLEME' : '')
  const pourVous = Boolean(user) && (fil ? fil === 'pour-vous' : suit && !nature && !categorie)

  return (
    <Page aside={<ContexteFil />}>
      <h1 className="sr-only">Accueil</h1>
      {flash && <Alert tone="success">{flash}</Alert>}
      <Composeur />
      {page === 1 && <BandeSalons />}
      <div className="carte flex flex-wrap items-center gap-x-2 px-2">
        {user && (
          <div role="group" aria-label="Fil affiché" className="flex gap-1">
            <button type="button" className="onglet" aria-pressed={pourVous} onClick={() => changer({ fil: 'pour-vous' })}>Pour vous</button>
            <button type="button" className="onglet" aria-pressed={!pourVous} onClick={() => changer({ fil: 'recents' })}>Récents</button>
          </div>
        )}
        <FeuilleFiltres nature={nature} statut={statut} reglable={Boolean(pourVous && suit)} onEffacer={() => changer({ type: '', statut: '', fil: pourVous ? 'pour-vous' : 'recents' })}
          onNature={(v) => changer({ type: v, statut: '', fil: pourVous ? 'pour-vous' : 'recents' })} onStatut={(v) => changer({ type: v ? 'PROBLEME' : nature, statut: v, fil: pourVous ? 'pour-vous' : 'recents' })} />
        <div className="ml-auto flex min-w-0 items-center gap-1.5 py-2 max-md:hidden">
          {pourVous && suit && <Link to="/technologies" aria-label="Régler mon fil" title="Régler mon fil" className="grid size-9 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"><Icon name="reglages" className="size-5" /></Link>}
          <Filtre><select aria-label="Nature" className={FILTRE} value={nature} onChange={(e) => changer({ type: e.target.value, statut: '', fil: pourVous ? 'pour-vous' : 'recents' })}>
            <option value="">Toutes les publications</option>
            {TYPES.map((t) => <option key={t.value} value={t.value}>{t.pluriel}</option>)}
          </select></Filtre>
          {(!nature || nature === 'PROBLEME') && (
            <Filtre><select aria-label="État" className={FILTRE} value={statut} onChange={(e) => changer({ type: e.target.value ? 'PROBLEME' : nature, statut: e.target.value, fil: pourVous ? 'pour-vous' : 'recents' })}>
              <option value="">Tous les états</option>
              {STATUTS.map((s) => <option key={s.value} value={s.value}>{s.pluriel}</option>)}
            </select></Filtre>
          )}
        </div>
      </div>
      {pourVous && !suit ? <ChoixInterets />
        : <ListeProblemes filtres={{ fil: pourVous ? 'pour-vous' : '', type: nature, statut, categorie, page }} onPage={allerPage}
            vide={nature || categorie ? 'Aucune publication ne correspond à ces filtres' : pourVous ? 'Rien de nouveau sur vos sujets' : 'Rien n’a encore été publié'}
            aide={pourVous && <>Suivez d'autres <Link to="/technologies" className="lien">technologies</Link> ou <Link to="/communautes" className="lien">communautés</Link>.</>} />}
    </Page>
  )
}

function ChoixInterets() {
  const { data } = useApi<{ technologies: Technologie[] }>(CHEMIN_TECHNOLOGIES)
  const populaires = [...(data?.technologies ?? [])].sort((a, b) => b.total - a.total).slice(0, 12)
  return (
    <div className="carte p-5">
      <h2 className="titre-section">Choisissez vos sujets</h2>
      <p className="mt-1 text-ink-2">Ce fil affichera les publications sur les technologies que vous suivez. Vous pouvez aussi rejoindre des <Link to="/communautes" className="lien">communautés</Link>.</p>
      <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
        {populaires.map((t) => <li key={t.nom} className="flex items-center justify-between gap-3 border-b border-line py-2"><span className="truncate font-mono text-meta">{t.nom} <span className="text-muted">{t.total}</span></span><BoutonSuivre technologie={t.nom} nom={t.nom} /></li>)}
      </ul>
    </div>
  )
}

const Filtre = ({ children }: { children: ReactNode }) => <span className="relative min-w-0 ">{children}<Icon name="chevron" className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-ink-2" /></span>
