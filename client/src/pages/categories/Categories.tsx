import { useState } from 'react'
import { CHEMIN_CATEGORIES, creerCategorie, modifierCategorie, supprimerCategorie } from '../../api/categories'
import CategorieForm from '../../components/categories/CategorieForm'
import ConfirmDialog from '../../components/commun/ConfirmDialog'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { Icon } from '../../components/Icon'
import { Alert } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import type { Categorie } from '../../types'

export default function Categories() {
  const { data, error, loading, reload } = useApi<{ categories: Categorie[] }>(CHEMIN_CATEGORIES)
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
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-tight">Catégories</h1>
        <p className="text-muted">Elles servent à classer et à filtrer les problèmes.</p>
      </header>
      {succes && <Alert tone="success">{succes}</Alert>}
      <section className="card p-6">
        <h2 className="mb-4 text-[17px] font-bold">Ajouter une catégorie</h2>
        <CategorieForm action="Ajouter" onSubmit={async (s) => { await creerCategorie(s); termine(`Catégorie « ${s.libelle} » ajoutée`) }} />
      </section>
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.categories.length === 0 ? <Vide titre="Aucune catégorie" />
        : (
          <ul className="card divide-y divide-line">
            {data.categories.map((c) => (
              <li key={c._id} className="p-5">
                {edition === c._id ? (
                  <CategorieForm initial={c} action="Enregistrer" onCancel={() => setEdition(null)}
                    onSubmit={async (s) => { await modifierCategorie(c._id, s); termine(`Catégorie « ${s.libelle} » modifiée`) }} />
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-0 flex-1 basis-60">
                      <p className="font-bold break-words">{c.libelle}</p>
                      <p className="break-words text-muted">{c.description || 'Sans description'}</p>
                    </div>
                    <button type="button" className="btn" aria-label={`Modifier ${c.libelle}`} onClick={() => setEdition(c._id)}><Icon name="edit" className="size-4" />Modifier</button>
                    <button type="button" className="btn text-[#C2361A] hover:border-[#C2361A]" aria-label={`Supprimer ${c.libelle}`} onClick={() => setASupprimer(c)}><Icon name="trash" className="size-4" />Supprimer</button>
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
