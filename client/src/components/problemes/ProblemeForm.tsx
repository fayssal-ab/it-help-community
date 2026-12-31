import { useState, type FormEvent } from 'react'
import { erreursChamps, messageErreur } from '../../api/erreurs'
import type { SaisieProbleme } from '../../api/problemes'
import type { TypePublication } from '../../types'
import ChampImages from './ChampImages'
import ChampPieces from './ChampPieces'
import ChampTags from './ChampTags'
import SelectCategorie from '../categories/SelectCategorie'
import { Alert, Field } from '../ui'

const VIDE: SaisieProbleme = { titre: '', description: '', categorie: '', tags: [], systeme: '', urgent: false }

/** Ce que chaque nature de publication demande à son auteur. */
const CONSIGNES: Record<TypePublication, { titre: string; description: string; systeme: string }> = {
  PROBLEME: { titre: 'Ex. : Le Wi-Fi se coupe toutes les 5 minutes', description: "Ce que vous faisiez, le message d'erreur exact, ce que vous avez déjà essayé.", systeme: 'Ex. : Windows 11' },
  DISCUSSION: { titre: 'La question que vous posez', description: 'Le contexte, votre avis actuel, et ce que vous aimeriez savoir des autres.', systeme: 'Si la question en dépend' },
  ARTICLE: { titre: 'Ce que le lecteur saura faire', description: 'Commencez par le résultat, puis les étapes. Le début sert de chapeau dans le fil.', systeme: 'Ex. : Debian 12' },
  PROJET: { titre: 'Ce que vous construisez', description: "Où en est le projet, ce qui manque, et qui vous cherchez.", systeme: 'Ex. : Python 3.12, Linux' },
}

interface Props {
  type: TypePublication
  initial?: SaisieProbleme
  avecImages?: boolean
  action: string
  onSubmit: (saisie: SaisieProbleme, images: File[], pieces: File[]) => Promise<void>
  onCancel: () => void
}

export default function ProblemeForm({ type, initial = VIDE, avecImages = false, action, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState(initial)
  const [images, setImages] = useState<File[]>([])
  const [pieces, setPieces] = useState<File[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const consignes = CONSIGNES[type]

  function set<K extends keyof SaisieProbleme>(cle: K, valeur: SaisieProbleme[K]) {
    setForm((f) => ({ ...f, [cle]: valeur }))
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== cle)))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const manquants: Record<string, string> = {}
    if (!form.titre.trim()) manquants.titre = 'Le titre est obligatoire'
    if (!form.description.trim()) manquants.description = 'La description est obligatoire'
    setErrors(manquants)
    setError(null)
    if (Object.keys(manquants).length) return
    setBusy(true)
    try {
      await onSubmit({ ...form, titre: form.titre.trim(), description: form.description.trim(), systeme: form.systeme.trim() }, images, pieces)
    } catch (err) {
      setError(messageErreur(err))
      setErrors(erreursChamps(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 p-4" noValidate>
      <Field label="Titre *" error={errors.titre} hint={`${form.titre.length}/150`}>
        <input className="input" maxLength={150} value={form.titre} onChange={(e) => set('titre', e.target.value)} placeholder={consignes.titre} aria-invalid={Boolean(errors.titre)} />
      </Field>
      <Field label="Description *" error={errors.description} hint={<>{consignes.description} Entourez une commande de <code className="font-mono">`accents graves`</code>, un bloc de code de <code className="font-mono">```langage</code>.</>}>
        <textarea className="input min-h-56" maxLength={10000} value={form.description} onChange={(e) => set('description', e.target.value)} aria-invalid={Boolean(errors.description)} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectCategorie value={form.categorie} onChange={(v) => set('categorie', v)} vide="Sans catégorie" error={errors.categorie} />
        <Field label="Système" error={errors.systeme}>
          <input className="input" maxLength={100} value={form.systeme} onChange={(e) => set('systeme', e.target.value)} placeholder={consignes.systeme} aria-invalid={Boolean(errors.systeme)} />
        </Field>
      </div>
      <ChampTags tags={form.tags} onChange={(v) => set('tags', v)} />
      {avecImages && <><ChampImages images={images} onChange={setImages} /><ChampPieces pieces={pieces} onChange={setPieces} /></>}
      {type === 'PROBLEME' && (
        <div className="champ">
          <span className="label">Urgence</span>
          <label className="flex w-fit cursor-pointer items-center gap-2.5">
            <input type="checkbox" className="size-4 accent-accent-plein" checked={form.urgent} onChange={(e) => set('urgent', e.target.checked)} />
            Ce problème bloque mon travail aujourd'hui
          </label>
        </div>
      )}
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <button className="btn btn-plein" disabled={busy}>{busy ? 'Envoi…' : action}</button>
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>Annuler</button>
      </div>
    </form>
  )
}
