/** Recherche globale (Ctrl K) : le champ de la barre du haut et son panneau. Sous 1024 px, un bouton l'ouvre en plein écran. */
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ToucheReact } from 'react'
import { flushSync } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { cheminRecherche } from '../api/social'
import { useAuth } from '../auth/AuthContext'
import { useApi } from '../hooks/useApi'
import type { ResultatsRecherche } from '../types'
import { normaliser } from '../utils/format'
import { liensDe } from './cadre/liens'
import { useRecherchesRecentes } from './cadre/recherches'
import { libre } from './cadre/touches'
import { Icon } from './Icon'
import { Picto } from './Pictos'
import ResultatsGlobaux, { Groupe, LIGNE } from './ResultatsGlobaux'

const DELAI = 250

export default function RechercheRapide() {
  const { key } = useLocation()
  const navigate = useNavigate()
  const zone = useRef<HTMLDivElement>(null)
  const champ = useRef<HTMLInputElement>(null)
  const bouton = useRef<HTMLButtonElement>(null)
  const [ouvertSur, setOuvertSur] = useState<string | null>(null)
  const [saisie, setSaisie] = useState('')
  const { recentes, retenir, oublier, toutOublier } = useRecherchesRecentes()
  const ouvert = ouvertSur === key
  const q = saisie.trim()

  // Le champ doit être visible avant de recevoir le focus, sinon le clavier du téléphone ne s'ouvre pas
  const ouvrir = useCallback(() => { flushSync(() => setOuvertSur(key)); champ.current?.focus(); champ.current?.select() }, [key])
  const fermer = () => { setOuvertSur(null); champ.current?.blur(); bouton.current?.focus() }

  useEffect(() => {
    const raccourci = (e: KeyboardEvent) => {
      const ctrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')
      if (ctrlK || (e.key === '/' && libre(e))) { e.preventDefault(); ouvrir() }
    }
    window.addEventListener('keydown', raccourci)
    return () => window.removeEventListener('keydown', raccourci)
  }, [ouvrir])

  useEffect(() => {
    if (!ouvert) return
    const dehors = (e: PointerEvent) => { if (!zone.current?.contains(e.target as Node)) setOuvertSur(null) }
    document.addEventListener('pointerdown', dehors)
    return () => document.removeEventListener('pointerdown', dehors)
  }, [ouvert])

  function chercher(texte: string) {
    retenir(texte)
    navigate(`/recherche?q=${encodeURIComponent(texte)}`)
    setSaisie('')
    fermer()
  }

  // Flèches haut et bas : passer d'un résultat à l'autre
  function auClavier(e: ToucheReact) {
    if (!ouvert) return
    if (e.key === 'Escape') { e.preventDefault(); return fermer() }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const cibles = [...(zone.current?.querySelectorAll<HTMLElement>('input, a[href], [data-resultat]') ?? [])]
    const suivant = cibles[cibles.indexOf(document.activeElement as HTMLElement) + (e.key === 'ArrowDown' ? 1 : -1)]
    e.preventDefault()
    suivant?.focus()
  }

  return (
    <>
      <button ref={bouton} type="button" className="rond ml-auto md:ml-0 lg:hidden" aria-label="Rechercher" onClick={ouvrir}><Icon name="recherche" className="size-5" /></button>
      <div ref={zone} data-recherche={ouvert ? '' : undefined} onKeyDown={auClavier} onBlur={(e) => { if (ouvert && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOuvertSur(null) }}
        className={`lg:relative lg:min-w-0 ${ouvert ? 'max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:flex max-lg:flex-col max-lg:bg-fond max-lg:pt-[env(safe-area-inset-top)]' : 'max-lg:hidden'}`}>
        <form role="search" className="flex items-center gap-1 max-lg:h-14 max-lg:border-b max-lg:border-line max-lg:px-2" onSubmit={(e: FormEvent) => { e.preventDefault(); if (q) chercher(q) }}>
          <button type="button" className="geste size-10 shrink-0 justify-center lg:hidden" aria-label="Fermer la recherche" onClick={fermer}><Icon name="chevron" className="size-6 rotate-90" /></button>
          <div className="relative min-w-0 flex-1 lg:w-60 lg:max-w-full">
            <Icon name="recherche" className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-muted" />
            <input ref={champ} type="search" name="q" autoComplete="off" aria-label="Rechercher" placeholder="Rechercher" value={saisie}
              onChange={(e) => { setSaisie(e.target.value); setOuvertSur(key) }} onFocus={() => setOuvertSur(key)} onClick={() => setOuvertSur(key)}
              className="peer h-10 w-full max-md:h-11 rounded-full bg-surface-2 pr-3 pl-10 text-corps transition-colors placeholder:text-muted hover:bg-line focus:bg-surface-2 focus:outline-2 focus:outline-offset-0 focus:outline-accent-plein max-lg:text-base [&::-webkit-search-cancel-button]:cursor-pointer" />
            {!saisie && <kbd aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-line-2 px-1.5 font-sans text-mini leading-5 text-muted peer-focus:hidden max-lg:hidden">Ctrl K</kbd>}
          </div>
        </form>
        {ouvert && (
          <div className="overflow-y-auto overscroll-contain p-2 max-lg:flex-1 lg:absolute lg:rounded-xl lg:bg-fond lg:shadow-menu lg:top-full lg:left-0 lg:mt-3 lg:max-h-[calc(100dvh-5rem)] lg:w-[27rem]"
            onClick={(e) => { if ((e.target as HTMLElement).closest('a')) { if (q.length > 1) retenir(q); setSaisie(''); fermer() } }}>
            {q ? <Resultats q={q} /> : <Recentes liste={recentes} onChoisir={chercher} onOublier={(r) => { oublier(r); champ.current?.focus() }} onToutOublier={() => { toutOublier(); champ.current?.focus() }} />}
          </div>
        )}
      </div>
    </>
  )
}

function Recentes({ liste, onChoisir, onOublier, onToutOublier }: { liste: string[]; onChoisir: (q: string) => void; onOublier: (q: string) => void; onToutOublier: () => void }) {
  if (!liste.length) return <p className="px-2 py-3 text-sm text-ink-2">Un message d'erreur, une technologie, le nom d'un membre ou d'une page.</p>
  return (
    <Groupe titre="Recherches récentes" action={<button type="button" className="action" onClick={onToutOublier}>Tout effacer</button>}>
      <ul>
        {liste.map((r) => (
          <li key={r} className="flex items-center gap-1">
            <button type="button" data-resultat className={`${LIGNE} min-w-0 flex-1 text-left`} onClick={() => onChoisir(r)}>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-2 text-ink-2"><Icon name="attente" /></span><span className="truncate text-corps">{r}</span>
            </button>
            <button type="button" className="geste size-10 shrink-0 justify-center" aria-label={`Effacer « ${r} »`} onClick={() => onOublier(r)}><Icon name="x" className="size-4" /></button>
          </li>
        ))}
      </ul>
    </Groupe>
  )
}

function Resultats({ q }: { q: string }) {
  const { user } = useAuth()
  const [demande, setDemande] = useState(q)
  useEffect(() => {
    const minuteur = setTimeout(() => setDemande(q), DELAI)
    return () => clearTimeout(minuteur)
  }, [q])
  const { data, error } = useApi<ResultatsRecherche>(demande.length > 1 ? cheminRecherche(demande) : null)
  const pages = q.length > 1 ? liensDe(user).filter((l) => normaliser(l.label).includes(normaliser(q))) : []

  return (
    <div className="space-y-3">
      <Link to={`/recherche?q=${encodeURIComponent(q)}`} className={LIGNE}>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-plein text-white"><Icon name="recherche" /></span>
        <span className="min-w-0 truncate text-corps">Tous les résultats pour <strong className="font-semibold">{q}</strong></span>
      </Link>
      {pages.length > 0 && <Groupe titre="Pages">{pages.map((l) => <Link key={l.to} to={l.to} className={LIGNE}><Picto name={l.picto} className="size-9" /><span className="text-corps font-medium">{l.label}</span></Link>)}</Groupe>}
      {q.length > 1 && (error ? <p role="alert" className="px-2 pb-2 text-sm text-danger">{error}</p>
        : !data ? <p role="status" className="px-2 pb-2 text-sm text-muted">Recherche…</p>
        : <ResultatsGlobaux data={data} max={4} q={demande} />)}
    </div>
  )
}
