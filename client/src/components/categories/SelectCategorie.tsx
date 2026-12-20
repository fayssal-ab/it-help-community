import { CHEMIN_CATEGORIES } from '../../api/categories'
import { useApi } from '../../hooks/useApi'
import type { Categorie } from '../../types'
import { Field } from '../ui'

interface Props { value: string; onChange: (id: string) => void; vide: string; error?: string }

export default function SelectCategorie({ value, onChange, vide, error }: Props) {
  const { data, error: erreurApi, loading } = useApi<{ categories: Categorie[] }>(CHEMIN_CATEGORIES)
  return (
    <Field label="Catégorie" error={error ?? (erreurApi && `Catégories indisponibles : ${erreurApi}`)}>
      <select className="input" value={data ? value : ''} disabled={!data} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)}>
        <option value="">{loading ? 'Chargement…' : vide}</option>
        {data?.categories.map((c) => <option key={c._id} value={c._id}>{c.libelle}</option>)}
      </select>
    </Field>
  )
}
