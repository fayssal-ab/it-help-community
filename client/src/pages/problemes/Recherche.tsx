import ChampRecherche from '../../components/commun/ChampRecherche'
import ListeProblemes from '../../components/problemes/ListeProblemes'
import { STATUTS } from '../../utils/problemes'
import SelectCategorie from '../../components/categories/SelectCategorie'
import { Field } from '../../components/ui'
import { useFiltres } from '../../hooks/useFiltres'

export default function Recherche() {
  const { filtres, filtrer, allerPage, reinitialiser } = useFiltres()
  const actifs = Boolean(filtres.q || filtres.statut || filtres.categorie || filtres.tag)
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-tight">Recherche</h1>
        <p className="text-muted">Votre problème a peut-être déjà une solution.</p>
      </header>
      <section aria-label="Critères de recherche" className="card space-y-4 p-5">
        <Field label="Mot-clé">
          <ChampRecherche type="search" value={filtres.q} onChange={(v) => filtrer('q', v)} placeholder="Ex. : wifi, écran bleu, imprimante…" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectCategorie value={filtres.categorie} onChange={(v) => filtrer('categorie', v)} vide="Toutes" />
          <Field label="Statut">
            <select className="input" value={filtres.statut} onChange={(e) => filtrer('statut', e.target.value)}>
              <option value="">Tous</option>
              {STATUTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </Field>
          <Field label="Tag" hint="Tag exact, majuscules comprises">
            <ChampRecherche value={filtres.tag} onChange={(v) => filtrer('tag', v)} placeholder="Ex. : dns" />
          </Field>
        </div>
        <button type="button" className="btn" onClick={reinitialiser} disabled={!actifs}>Réinitialiser les filtres</button>
      </section>
      <ListeProblemes filtres={filtres} onPage={allerPage} vide={actifs ? 'Aucun résultat pour ces critères' : 'Aucun problème publié pour le moment'} />
    </div>
  )
}
