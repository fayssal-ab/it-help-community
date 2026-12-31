import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CHEMIN_CATEGORIES, creerCategorie, modifierCategorie, supprimerCategorie } from '../../api/categories'
import CategorieForm from '../../components/categories/CategorieForm'
import ConfirmDialog from '../../components/commun/ConfirmDialog'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { Icon } from '../../components/Icon'
import Page from '../../components/Page'
import { Embleme } from '../../components/Pictos'
import { Alert, EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Categorie } from '../../types'

export default function Categories() {
  const { data, error, loading, reload } = useApi<{ categories: Categorie[] }>(CHEMIN_CATEGORIES)
  useTitre('Catégories')
  const [succes, setSucces] = useState<string | null>(null)
  const [edition, setEdition] = useState<string | null>(null)
  const [aSupprimer, setASupprimer] = useState<Categorie | null>(null)

  function termine(message: string) {
    setSucces(message)
    setEdition(null)
    setASupprimer(null)
    reload()
  }

  return (
    <Page large>
      <EnTetePage titre="Catégories" picto="categories">Chaque catégorie est une communauté que les membres peuvent rejoindre.</EnTetePage>
      {succes && <Alert tone="success">{succes}</Alert>}
      <section className="carte p-4">
        <h2 className="titre-section mb-3">Ajouter une catégorie</h2>
        <CategorieForm action="Ajouter" onSubmit={async (s) => { await creerCategorie(s); termine(`Catégorie « ${s.libelle} » ajoutée`) }} />
      </section>
      {loading ? <Chargement grille />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.categories.length === 0 ? <Vide titre="Aucune catégorie" illustration="fil" />
        : (
          <ul className="grid gap-4 max-md:gap-px md:grid-cols-2">
            {data.categories.map((c) => (
              <li key={c._id} className={`carte p-4 ${edition === c._id ? 'md:col-span-2' : ''}`}>
                {edition === c._id ? (
                  <CategorieForm initial={c} action="Enregistrer" onCancel={() => setEdition(null)}
                    onSubmit={async (s) => { await modifierCategorie(c._id, s); termine(`Catégorie « ${s.libelle} » modifiée`) }} />
                ) : (
                  <div className="flex items-center gap-3">
                    <Embleme nom={c.libelle} className="size-12" />
                    <div className="min-w-0 flex-1">
                      <h2 className="titre-section"><Link to={`/communautes/${c._id}`} className="hover:text-accent">{c.libelle}</Link></h2>
                      <p className="text-sm break-words text-ink-2">{c.description || 'Sans description'}</p>
                    </div>
                    <div className="flex shrink-0">
                      <button type="button" className="geste size-10 justify-center" aria-label={`Modifier ${c.libelle}`} title="Modifier" onClick={() => setEdition(c._id)}><Icon name="crayon" /></button>
                      <button type="button" className="geste size-10 justify-center hover:text-danger" aria-label={`Supprimer ${c.libelle}`} title="Supprimer" onClick={() => setASupprimer(c)}><Icon name="corbeille" /></button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      {aSupprimer && (
        <ConfirmDialog titre={`Supprimer « ${aSupprimer.libelle} » ?`} action="Supprimer définitivement" onClose={() => setASupprimer(null)}
          onConfirm={async () => { await supprimerCategorie(aSupprimer._id); termine(`Catégorie « ${aSupprimer.libelle} » supprimée`) }}>
          <p>Cette action est définitive. Une catégorie utilisée par des problèmes ne peut pas être supprimée.</p>
        </ConfirmDialog>
      )}
    </Page>
  )
}
