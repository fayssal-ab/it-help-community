import { useRef, useState, type FormEvent } from 'react'
import { erreursChamps, messageErreur } from '../../api/erreurs'
import type { SaisieProbleme } from '../../api/problemes'
import type { TypePublication } from '../../types'
import ChampImages from './ChampImages'
import ChampPieces from './ChampPieces'
import ChampTags from './ChampTags'
import EditeurTexte from './EditeurTexte'
import { ajouterImages, ajouterPieces, FORMATS_IMAGES } from './fichiers'
import SelectCategorie from '../categories/SelectCategorie'
import { Icon } from '../Icon'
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
  const [refusImages, setRefusImages] = useState<string[]>([])
  const [refusPieces, setRefusPieces] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const consignes = CONSIGNES[type]
  const formulaire = useRef<HTMLFormElement>(null)

  function set<K extends keyof SaisieProbleme>(cle: K, valeur: SaisieProbleme[K]) {
    setForm((f) => ({ ...f, [cle]: valeur }))
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== cle)))
  }

  function recevoirImages(nouvelles: File[]) {
    const { fichiers, refus } = ajouterImages(images, nouvelles)
    setImages(fichiers)
    setRefusImages(refus)
  }

  function recevoirPieces(nouvelles: File[]) {
    const { fichiers, refus } = ajouterPieces(pieces, nouvelles)
    setPieces(fichiers)
    setRefusPieces(refus)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const manquants: Record<string, string> = {}
    if (!form.titre.trim()) manquants.titre = 'Le titre est obligatoire'
    if (!form.description.trim()) manquants.description = 'La description est obligatoire'
    setErrors(manquants)
    setError(null)
    if (Object.keys(manquants).length) {
      // Le bouton reste sous le pouce, le champ oublié peut être hors de l'écran
      requestAnimationFrame(() => formulaire.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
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
    <form ref={formulaire} onSubmit={submit} className="space-y-4 max-md:flex max-md:flex-col max-md:gap-2 max-md:space-y-0 max-md:pb-4" noValidate>
      <div className="carte space-y-5 p-4 sm:p-5">
        <Field label="Titre *" error={errors.titre} hint={`${form.titre.length}/150`}>
          <input className="input" maxLength={150} value={form.titre} onChange={(e) => set('titre', e.target.value)} placeholder={consignes.titre} aria-invalid={Boolean(errors.titre)} />
        </Field>
        <EditeurTexte label="Description *" value={form.description} onChange={(v) => set('description', v)} max={10000} lignes={8} error={errors.description} aide={consignes.description} onImages={avecImages ? recevoirImages : undefined} />
        {type === 'PROBLEME' && (
          <label className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${form.urgent ? 'bg-danger/10' : 'bg-surface-2 hover:bg-line'}`}>
            <Icon name="urgent" className={`size-5 ${form.urgent ? 'text-danger' : 'text-ink-2'}`} />
            <span className="flex-1 text-sm"><span className="block font-medium">Urgent</span><span className="block text-meta text-ink-2">Ce problème bloque mon travail aujourd'hui</span></span>
            <input type="checkbox" className="size-5 accent-accent-plein" checked={form.urgent} onChange={(e) => set('urgent', e.target.checked)} />
          </label>
        )}
      </div>
      <div className="carte space-y-5 p-4 sm:p-5 max-md:order-1">
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectCategorie value={form.categorie} onChange={(v) => set('categorie', v)} vide="Sans catégorie" error={errors.categorie} />
          <Field label="Système" error={errors.systeme}>
            <input className="input" maxLength={100} value={form.systeme} onChange={(e) => set('systeme', e.target.value)} placeholder={consignes.systeme} aria-invalid={Boolean(errors.systeme)} />
          </Field>
        </div>
        <ChampTags tags={form.tags} onChange={(v) => set('tags', v)} />
      </div>
      {avecImages && (
        <div id="images" className="carte scroll-mt-20 space-y-5 p-4 sm:p-5">
          <ChampImages images={images} refus={refusImages} onAjouter={recevoirImages} onRetirer={(i) => { setImages(images.filter((_, j) => j !== i)); setRefusImages([]) }} />
          <ChampPieces pieces={pieces} refus={refusPieces} onAjouter={recevoirPieces} onRetirer={(i) => { setPieces(pieces.filter((_, j) => j !== i)); setRefusPieces([]) }} />
        </div>
      )}
      {error && <div className="max-md:order-2 max-md:px-2"><Alert>{error}</Alert></div>}
      <div className="carte flex flex-wrap justify-end gap-2 p-3 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-30 max-md:flex-nowrap max-md:border-t max-md:border-line max-md:px-3 max-md:pt-2 max-md:pb-[calc(.5rem+env(safe-area-inset-bottom))]">
        {avecImages && (
          <label className="geste relative mr-auto justify-center focus-within:outline-2 focus-within:outline-accent md:hidden">
            <Icon name="camera" className="size-6 text-p-menthe" />Photo{images.length > 0 && ` (${images.length})`}
            <input type="file" multiple accept={FORMATS_IMAGES.join(',')} className="sr-only" onChange={(e) => { recevoirImages([...(e.target.files ?? [])]); e.target.value = ''; document.getElementById('images')?.scrollIntoView({ block: 'center' }) }} />
          </label>
        )}
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>Annuler</button>
        <button className="btn btn-plein min-w-32" disabled={busy}>{busy ? 'Envoi…' : action}</button>
      </div>
    </form>
  )
}
