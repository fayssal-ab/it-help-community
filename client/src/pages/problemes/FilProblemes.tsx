import { Link } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import ListeProblemes from '../../components/problemes/ListeProblemes'
import { STATUTS } from '../../utils/problemes'
import SelectCategorie from '../../components/categories/SelectCategorie'
import { Alert } from '../../components/ui'
import { useFiltres } from '../../hooks/useFiltres'
import { useFlash } from '../../hooks/useFlash'

const ONGLETS = [{ value: '', label: 'Récents' }, ...STATUTS.map((s) => ({ value: s.value as string, label: s.pluriel }))]

export default function FilProblemes() {
  const { filtres: { statut, categorie, page }, filtrer, allerPage } = useFiltres()
  const flash = useFlash()
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Fil des problèmes</h1>
          <p className="text-muted">Les derniers problèmes publiés par la communauté.</p>
        </div>
        <Link to="/problemes/nouveau" className="btn btn-lime"><Icon name="plus" className="size-4" />Publier un problème</Link>
      </header>
      {flash && <Alert tone="success">{flash}</Alert>}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div role="group" aria-label="Filtrer par statut" className="flex flex-wrap gap-1.5">
          {ONGLETS.map((o) => (
            <button key={o.value} type="button" aria-pressed={statut === o.value} onClick={() => filtrer('statut', o.value)} className={`btn ${statut === o.value ? 'btn-ink' : ''}`}>{o.label}</button>
          ))}
        </div>
        <div className="w-full sm:w-56"><SelectCategorie value={categorie} onChange={(v) => filtrer('categorie', v)} vide="Toutes" /></div>
      </div>
      <ListeProblemes filtres={{ statut, categorie, page }} onPage={allerPage} vide={statut || categorie ? 'Aucun problème ne correspond à ces filtres' : 'Aucun problème publié pour le moment'} />
    </div>
  )
}
