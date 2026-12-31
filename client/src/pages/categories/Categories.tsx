import { useState } from 'react'
import { CHEMIN_CATEGORIES, creerCategorie, modifierCategorie, supprimerCategorie } from '../../api/categories'
import CategorieForm from '../../components/categories/CategorieForm'
import ConfirmDialog from '../../components/commun/ConfirmDialog'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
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
    <div className="min-h-dvh border-line lg:border-r">
      <EnTetePage titre="Catégories">Chaque catégorie est une communauté que les membres peuvent rejoindre.</EnTetePage>
      {succes && <div className="p-4 pb-0"><Alert tone="success">{succes}</Alert></div>}
      <section className="border-b border-line p-4">
        <h2 className="titre-section mb-3">Ajouter une catégorie</h2>
        <CategorieForm action="Ajouter" onSubmit={async (s) => { await creerCategorie(s); termine(`Catégorie « ${s.libelle} » ajoutée`) }} />
      </section>
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.categories.length === 0 ? <Vide titre="Aucune catégorie" />
        : (
          <ul className="divide-y divide-line border-b border-line">
            {data.categories.map((c) => (
              <li key={c._id} className="px-4 py-3">
                {edition === c._id ? (
                  <CategorieForm initial={c} action="Enregistrer" onCancel={() => setEdition(null)}
                    onSubmit={async (s) => { await modifierCategorie(c._id, s); termine(`Catégorie « ${s.libelle} » modifiée`) }} />
                ) : (
                  <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
                    <div className="min-w-0 flex-1 basis-60">
                      <p className="font-medium break-words">{c.libelle}</p>
                      <p className="break-words text-muted">{c.description || 'Sans description'}</p>
                    </div>
                    <button type="button" className="action" aria-label={`Modifier ${c.libelle}`} onClick={() => setEdition(c._id)}>Modifier</button>
                    <button type="button" className="action text-danger" aria-label={`Supprimer ${c.libelle}`} onClick={() => setASupprimer(c)}>Supprimer</button>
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
    </div>
  )
}
