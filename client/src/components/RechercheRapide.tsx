/** Recherche globale (Ctrl K) : publications, solutions, technologies et membres pendant la frappe. */
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cheminRecherche } from '../api/social'
import { useApi } from '../hooks/useApi'
import type { ResultatsRecherche } from '../types'
import ChampRecherche from './commun/ChampRecherche'
import ResultatsGlobaux from './ResultatsGlobaux'

export default function RechercheRapide({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const { data, error, loading } = useApi<ResultatsRecherche>(q.length > 1 ? cheminRecherche(q) : null)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function toutVoir(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const saisie = String(new FormData(e.currentTarget).get('q') ?? '').trim()
    if (!saisie) return
    navigate(`/recherche?q=${encodeURIComponent(saisie)}`)
    onClose()
  }

  // Flèches haut et bas : passer d'un résultat à l'autre
  function deplacer(e: KeyboardEvent) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const cibles = [...(ref.current?.querySelectorAll<HTMLElement>('input, a[href]') ?? [])]
    const suivant = cibles[cibles.indexOf(document.activeElement as HTMLElement) + (e.key === 'ArrowDown' ? 1 : -1)]
    if (suivant) { e.preventDefault(); suivant.focus() }
  }

  return (
    <dialog ref={ref} aria-label="Recherche" onCancel={onClose} onKeyDown={deplacer} onClick={(e) => { if (e.target === ref.current) onClose() }}
      className="mx-auto mt-[10vh] w-[calc(100%-1.5rem)] max-w-xl rounded-lg border border-line-2 bg-fond p-0 text-ink shadow-xl backdrop:bg-black/40">
      <form role="search" onSubmit={toutVoir} className="border-b border-line p-3">
        <ChampRecherche name="q" type="search" autoFocus autoComplete="off" aria-label="Rechercher" value={q} onChange={setQ} placeholder="Une erreur, une technologie, un membre" />
      </form>
      <div className="max-h-[60vh] overflow-y-auto p-3" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) onClose() }}>
        {q.length < 2 ? <p className="px-1 py-2 text-sm text-muted">Tapez au moins deux lettres. Entrée ouvre la recherche complète.</p>
          : error ? <p role="alert" className="px-1 py-2 text-sm text-danger">{error}</p>
          : loading || !data ? <p role="status" className="px-1 py-2 text-sm text-muted">Recherche…</p>
          : <><ResultatsGlobaux data={data} max={4} /><Link to={`/recherche?q=${encodeURIComponent(q)}`} className="lien mt-3 block px-1 text-sm">Tous les résultats pour « {q} »</Link></>}
      </div>
    </dialog>
  )
}
