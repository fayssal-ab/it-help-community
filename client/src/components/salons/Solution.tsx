/**
 * La solution commune. Chaque enregistrement porte la version de départ : si un autre membre a enregistré
 * entre-temps, le serveur refuse (409) et les deux textes sont montrés pour choisir.
 */
import { useId, useState } from 'react'
import { ApiError } from '../../api/client'
import { messageErreur } from '../../api/erreurs'
import { enregistrerSolution, publierSolution } from '../../api/salons'
import { useAuth } from '../../auth/AuthContext'
import type { DocumentSalon, Salon } from '../../types'
import ConfirmDialog from '../commun/ConfirmDialog'
import { Icon } from '../Icon'
import { Illustration } from '../Pictos'
import Texte from '../Texte'
import { Alert } from '../ui'

interface Props {
  salon: Salon
  peutEcrire: boolean
  /** Texte en cours de modification, ou null en lecture. */
  brouillon: string | null
  setBrouillon: (texte: string | null) => void
  onDocument: (document: DocumentSalon) => void
  onPublie: (reponse: string) => void
}

export default function Solution({ salon, peutEcrire, brouillon, setBrouillon, onDocument, onPublie }: Props) {
  const { user } = useAuth()
  const id = useId()
  const doc = salon.document
  // Version sur laquelle le brouillon a commencé : celle affichée à l'ouverture de l'éditeur
  const [depart, setDepart] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [conflit, setConflit] = useState<DocumentSalon | null>(null)
  const [publication, setPublication] = useState(false)
  if (brouillon !== null && depart === null) setDepart(doc.version)
  if (brouillon === null && depart !== null) setDepart(null)

  const helper = user?.role === 'Helper' || user?.role === 'Admin'
  const auteur = (d: DocumentSalon) => (d.modifiePar ? `${d.modifiePar.prenom} ${d.modifiePar.nom}` : 'un membre')
  const depasse = brouillon !== null && depart !== null && doc.version > depart && !conflit

  function fermer() {
    setBrouillon(null)
    setConflit(null)
    setError(null)
  }

  async function enregistrer(version: number) {
    setBusy(true)
    setError(null)
    try {
      onDocument((await enregistrerSolution(salon._id, brouillon ?? '', version)).document)
      fermer()
    } catch (err) {
      const autre = err instanceof ApiError && err.status === 409 ? (err.details.document as DocumentSalon | undefined) : undefined
      if (autre) setConflit(autre)
      else setError(messageErreur(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-label="Solution commune" className="flex min-h-0 flex-1 flex-col">
      <header className="flex min-h-12 items-center gap-3 border-b border-line px-4 py-2">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-p-violet"><Icon name="fichier" className="size-5" /></span>
        <div className="min-w-0 flex-1"><h2 className="titre-section">Solution commune</h2>{doc.version > 0 && <p className="meta truncate">Version {doc.version}, par {auteur(doc)}</p>}</div>
        {peutEcrire && brouillon === null && <button type="button" className="btn btn-petit" onClick={() => setBrouillon(doc.contenu)}>{doc.contenu ? 'Modifier' : 'Commencer'}</button>}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {brouillon === null
          ? doc.contenu ? <Texte>{doc.contenu}</Texte> : <div className="py-6 text-center"><Illustration name="reponses" className="mx-auto mb-4 h-28" /><p className="titre-section">Rien n'est encore écrit</p><p className="mx-auto mt-1 max-w-xs text-sm text-ink-2">Notez ici la cause et les étapes : ce texte deviendra la réponse publiée.</p></div>
          : (
            <div className="flex h-full flex-col gap-3">
              {depasse && <Alert tone="info">{auteur(doc)} vient d'enregistrer une autre version. Vous choisirez en enregistrant la vôtre.</Alert>}
              {error && <Alert>{error}</Alert>}
              {conflit && (
                <div role="alert" className="space-y-2.5 rounded-md border border-attente p-3 text-sm">
                  <p className="font-medium">{auteur(conflit)} a enregistré une autre version pendant que vous écriviez.</p>
                  <div className="max-h-48 overflow-y-auto rounded border border-line bg-surface p-2.5"><Texte>{conflit.contenu}</Texte></div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn btn-petit" disabled={busy} onClick={() => { onDocument(conflit); fermer() }}>Prendre sa version</button>
                    <button type="button" className="btn btn-petit" disabled={busy} onClick={() => enregistrer(conflit.version)}>Enregistrer la mienne à la place</button>
                  </div>
                </div>
              )}
              <label htmlFor={id} className="sr-only">Texte de la solution</label>
              <textarea id={id} maxLength={10000} value={brouillon} onChange={(e) => setBrouillon(e.target.value)} placeholder="La cause, les étapes, et comment vérifier que c'est réglé." className="input min-h-60 max-md:min-h-32 flex-1 resize-none font-mono text-meta leading-relaxed" />
            </div>
          )}
      </div>
      {brouillon !== null && peutEcrire ? (
        <footer className="flex items-center gap-2 border-t border-line px-4 py-3 max-md:pb-[calc(.75rem+env(safe-area-inset-bottom))] max-md:[&>.btn]:flex-1">
          {!conflit && <button type="button" className="btn btn-petit btn-plein" disabled={busy} onClick={() => enregistrer(depart ?? doc.version)}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>}
          <button type="button" className="btn btn-petit" disabled={busy} onClick={fermer}>Annuler</button>
        </footer>
      ) : peutEcrire && doc.contenu && (
        <footer className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3 max-md:pb-[calc(.75rem+env(safe-area-inset-bottom))] max-md:[&>.btn]:flex-1">
          {helper ? <button type="button" className="btn btn-petit btn-plein" onClick={() => setPublication(true)}>Publier comme réponse</button> : <p className="meta">Un Helper du salon pourra publier cette solution comme réponse.</p>}
        </footer>
      )}
      {publication && (
        <ConfirmDialog titre="Publier cette solution ?" action="Publier et fermer le salon" neutre onClose={() => setPublication(false)}
          onConfirm={async () => onPublie((await publierSolution(salon._id)).reponse._id)}>
          <p>Elle devient une réponse à la question, signée par vous et créditée aux autres rédacteurs. Le salon se ferme et reste lisible.</p>
        </ConfirmDialog>
      )}
    </section>
  )
}
