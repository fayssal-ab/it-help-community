import { CHEMIN_CATEGORIES } from '../../api/categories'
import { useApi } from '../../hooks/useApi'
import type { Categorie } from '../../types'
import { Embleme } from '../Pictos'
import { Field } from '../ui'

interface Props { value: string; onChange: (id: string) => void; vide: string; error?: string }

export default function SelectCategorie({ value, onChange, vide, error }: Props) {
  const { data, error: erreurApi, loading } = useApi<{ categories: Categorie[] }>(CHEMIN_CATEGORIES)
  const choisie = data?.categories.find((c) => c._id === value)
  return (
    <Field label="Catégorie" error={error ?? (erreurApi && `Catégories indisponibles : ${erreurApi}`)}>
      <span className="flex items-center gap-2.5">
        {choisie && <Embleme nom={choisie.libelle} className="size-9" />}
        <select className="input min-w-0" value={data ? value : ''} disabled={!data} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)}>
          <option value="">{loading ? 'Chargement…' : vide}</option>
          {data?.categories.map((c) => <option key={c._id} value={c._id}>{c.libelle}</option>)}
        </select>
      </span>
    </Field>
  )
}
