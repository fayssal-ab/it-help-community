/** Accueil : le fil de la communauté. « Pour vous » suit les technologies et les communautés du membre. */
import { Link } from 'react-router-dom'
import { CHEMIN_TECHNOLOGIES } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import BoutonSuivre from '../../components/BoutonSuivre'
import { ContexteFil } from '../../components/Contexte'
import Page from '../../components/Page'
import ListeProblemes from '../../components/problemes/ListeProblemes'
import { Alert, Avatar } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useFiltres } from '../../hooks/useFiltres'
import { useFlash } from '../../hooks/useFlash'
import { useTitre } from '../../hooks/useTitre'
import type { Technologie } from '../../types'
import { STATUTS, TYPES } from '../../utils/problemes'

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
      {user && (
        <div role="group" aria-label="Fil affiché" className="onglets">
          <button type="button" className="onglet" aria-pressed={pourVous} onClick={() => changer({ fil: 'pour-vous' })}>Pour vous</button>
          <button type="button" className="onglet" aria-pressed={!pourVous} onClick={() => changer({ fil: 'recents' })}>Récents</button>
        </div>
      )}
      {flash && <div className="border-b border-line p-4"><Alert tone="success">{flash}</Alert></div>}
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        {user && <Avatar user={user} />}
        <div className="min-w-0 flex-1">
          <Link to="/problemes/nouveau" className="block truncate rounded-md border border-line-2 px-3 py-2 text-sm text-muted hover:bg-surface-2">Décrivez un problème ou partagez ce que vous savez</Link>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-4 py-2 text-[13px]">
        <select aria-label="Nature" className="rounded border border-line bg-fond px-2 py-1" value={nature} onChange={(e) => changer({ type: e.target.value, statut: '', fil: pourVous ? 'pour-vous' : 'recents' })}>
          <option value="">Toutes les publications</option>
          {TYPES.map((t) => <option key={t.value} value={t.value}>{t.pluriel}</option>)}
        </select>
        {(!nature || nature === 'PROBLEME') && (
          <select aria-label="État" className="rounded border border-line bg-fond px-2 py-1" value={statut} onChange={(e) => changer({ type: e.target.value ? 'PROBLEME' : nature, statut: e.target.value, fil: pourVous ? 'pour-vous' : 'recents' })}>
            <option value="">Tous les états</option>
            {STATUTS.map((s) => <option key={s.value} value={s.value}>{s.pluriel}</option>)}
          </select>
        )}
        {pourVous && suit && <Link to="/technologies" className="lien ml-auto">Régler mon fil</Link>}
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
    <div className="px-4 py-6">
      <h2 className="titre-section">Choisissez vos sujets</h2>
      <p className="mt-1 text-ink-2">Ce fil affichera les publications sur les technologies que vous suivez. Vous pouvez aussi rejoindre des <Link to="/communautes" className="lien">communautés</Link>.</p>
      <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
        {populaires.map((t) => <li key={t.nom} className="flex items-center justify-between gap-3 border-b border-line py-2"><span className="truncate font-mono text-[13px]">{t.nom} <span className="text-muted">{t.total}</span></span><BoutonSuivre technologie={t.nom} nom={t.nom} /></li>)}
      </ul>
    </div>
  )
}
