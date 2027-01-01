/** Messages et code échangés dans un salon. */
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { messageErreur } from '../../api/erreurs'
import { envoyerMessage } from '../../api/salons'
import { useAuth } from '../../auth/AuthContext'
import type { MessageSalon, Salon } from '../../types'
import { dateHeure } from '../../utils/format'
import Code from '../Code'
import { Icon } from '../Icon'
import Texte from '../Texte'
import { Avatar, Membre } from '../ui'

// Même liste que server/src/models/Salon.js
const LANGAGES = ['texte', 'bash', 'powershell', 'javascript', 'typescript', 'python', 'java', 'c', 'php', 'sql', 'json', 'yaml', 'html', 'css']
const CINQ_MINUTES = 5 * 60_000

interface Props { salon: Salon; messages: MessageSalon[]; peutEcrire: boolean; onEnvoi: () => Promise<void>; onAjouter: (code: string, langage: string) => void; onRejoindre: () => void }

/** Même auteur, à moins de cinq minutes : les bulles forment un groupe. */
const suite = (m: MessageSalon, avant?: MessageSalon) =>
  Boolean(avant && avant.type !== 'SYSTEME' && avant.auteur?._id === m.auteur?._id && Date.parse(m.createdAt) - Date.parse(avant.createdAt) < CINQ_MINUTES)

const jourDe = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
const heure = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

export default function Echanges({ salon, messages, peutEcrire, onEnvoi, onAjouter, onRejoindre }: Props) {
  const { user } = useAuth()
  const zone = useRef<HTMLDivElement>(null)
  const enBas = useRef(true)
  // Rester en bas quand un message arrive, sauf si le membre relit l'historique
  useLayoutEffect(() => {
    if (enBas.current && zone.current) zone.current.scrollTop = zone.current.scrollHeight
  }, [messages])
  // Le clavier du téléphone réduit la zone : le dernier message reste visible
  useEffect(() => {
    const z = zone.current
    if (!z) return
    const observateur = new ResizeObserver(() => { if (enBas.current) z.scrollTop = z.scrollHeight })
    observateur.observe(z)
    return () => observateur.disconnect()
  }, [])

  return (
    <>
      <details className="group shrink-0 border-b border-line">
        <summary className="flex min-h-11 list-none items-center gap-2.5 px-4 text-sm font-medium transition-colors hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
          <Icon name="question" className="size-5 text-p-corail" />Relire la question<Icon name="chevron" className="ml-auto size-4 text-muted transition-transform group-open:rotate-180" />
        </summary>
        <div className="max-h-[40dvh] overflow-y-auto px-4 pt-1 pb-4">
          <Texte className="text-sm">{salon.probleme.description}</Texte>
          {salon.probleme.systeme && <p className="meta mt-2">{salon.probleme.systeme}</p>}
        </div>
      </details>
      <div ref={zone} tabIndex={0} role="log" aria-label="Échanges" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4" onScroll={(e) => { const z = e.currentTarget; enBas.current = z.scrollHeight - z.scrollTop - z.clientHeight < 60 }}>
        {messages.map((m, i) => {
          const avant = messages[i - 1]
          const nouveauJour = !avant || jourDe(avant.createdAt) !== jourDe(m.createdAt)
          return (
            <Fragment key={m._id}>
              {nouveauJour && <p className="meta my-3 flex items-center gap-3 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">{jourDe(m.createdAt)}</p>}
              {m.type === 'SYSTEME'
                ? <p className="meta my-2 text-center">{m.auteur ? `${m.auteur.prenom} ${m.auteur.nom}` : 'Un ancien membre'} {m.contenu}</p>
                : <Bulle message={m} debut={nouveauJour || !suite(m, avant)} fin={!messages[i + 1] || !suite(messages[i + 1], m)} moi={m.auteur?._id === user?.id}
                    onAjouter={peutEcrire ? onAjouter : undefined} />}
            </Fragment>
          )
        })}
      </div>
      {peutEcrire ? <Saisie salon={salon._id} onEnvoi={async () => { enBas.current = true; await onEnvoi() }} />
        : salon.statut === 'OUVERT' && <div className="border-t border-line px-4 py-3 max-md:py-2.5 max-md:pb-[calc(.625rem+env(safe-area-inset-bottom))]"><p className="meta max-md:hidden">Rejoignez le salon pour écrire.</p><button type="button" className="btn btn-plein w-full md:hidden" onClick={onRejoindre}>Rejoindre pour écrire</button></div>}
    </>
  )
}

/** Les messages d'un même auteur se suivent : son nom sur le premier, sa photo à côté du dernier. */
function Bulle({ message: m, debut, fin, moi, onAjouter }: { message: MessageSalon; debut: boolean; fin: boolean; moi: boolean; onAjouter?: Props['onAjouter'] }) {
  const code = m.type === 'CODE'
  return (
    <div className={`flex items-end gap-2 ${debut ? 'mt-4' : 'mt-1'} ${moi ? 'justify-end' : ''}`}>
      {!moi && <span className="flex w-7 shrink-0">{fin && <Avatar user={m.auteur} taille="sm" />}</span>}
      <div className={`flex max-w-[85%] min-w-0 flex-col sm:max-w-[78%] ${code ? 'w-full' : ''} ${moi ? 'items-end' : 'items-start'}`}>
        {debut && <p className="mb-1 flex max-w-full items-center gap-2 px-1 text-meta">{!moi && <Membre auteur={m.auteur} />}<time className="meta" dateTime={m.createdAt}>{heure(m.createdAt)}</time></p>}
        {code
          ? <div className="w-full"><Code code={m.contenu} langage={m.langage}>{onAjouter && <button type="button" className="cible font-medium hover:text-accent" onClick={() => onAjouter(m.contenu, m.langage)}>Ajouter à la solution</button>}</Code></div>
          : <div title={dateHeure(m.createdAt)} className={`max-w-full min-w-0 rounded-2xl px-3.5 py-2 ${moi
              ? `bg-accent-plein text-white [&_p_code]:bg-white/20 [&_pre]:text-ink ${fin ? 'rounded-br-md' : ''}`
              : `bg-surface-2 [&_p_code]:bg-fond ${fin ? 'rounded-bl-md' : ''}`}`}><Texte>{m.contenu}</Texte></div>}
      </div>
    </div>
  )
}

function Saisie({ salon, onEnvoi }: { salon: string; onEnvoi: () => Promise<void> }) {
  const id = useId()
  const champ = useRef<HTMLTextAreaElement>(null)
  const [contenu, setContenu] = useState('')
  const [code, setCode] = useState(false)
  const [langage, setLangage] = useState('bash')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Après un envoi ou un changement de mode, pas à l'arrivée : le clavier du téléphone masquerait l'échange
  const actif = useRef(false)
  useEffect(() => { if (actif.current && !busy) champ.current?.focus({ preventScroll: true }) }, [busy, code])

  async function envoyer(e?: FormEvent) {
    e?.preventDefault()
    if (!contenu.trim() || busy) return
    actif.current = true
    setBusy(true)
    setError(null)
    try {
      await envoyerMessage(salon, code ? { type: 'CODE', contenu, langage } : { type: 'TEXTE', contenu: contenu.trim() })
      setContenu('')
      setCode(false)
      await onEnvoi()
    } catch (err) {
      setError(messageErreur(err))
    } finally {
      setBusy(false)
    }
  }

  // Message : Entrée envoie. Code : Entrée va à la ligne, Ctrl Entrée envoie.
  function clavier(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || (code && !e.ctrlKey && !e.metaKey)) return
    e.preventDefault()
    void envoyer()
  }

  return (
    <form onSubmit={envoyer} className="shrink-0 border-t border-line px-3 py-2.5 max-md:px-2 max-md:py-2 max-md:pb-[calc(.5rem+env(safe-area-inset-bottom))] md:px-4">
      <label htmlFor={id} className="sr-only">{code ? 'Code' : 'Message'}</label>
      {code && (
        <div className="mb-2 flex items-center gap-3">
          <select aria-label="Langage" className="input w-auto py-1.5 text-meta" value={langage} onChange={(e) => setLangage(e.target.value)}>{LANGAGES.map((l) => <option key={l}>{l}</option>)}</select>
          <span className="meta max-sm:hidden">Ctrl Entrée pour envoyer</span>
        </div>
      )}
      <div className="flex items-end gap-2">
        <button type="button" className="rond aria-pressed:bg-accent-fond aria-pressed:text-accent" aria-pressed={code} aria-label="Envoyer du code" title="Envoyer du code" onClick={() => { actif.current = true; setCode(!code) }}><Icon name="code" className="size-5" /></button>
        <textarea id={id} ref={champ} rows={code ? 5 : 1} maxLength={code ? 10000 : 4000} value={contenu} readOnly={busy} onChange={(e) => setContenu(e.target.value)} onKeyDown={clavier}
          placeholder={code ? 'Collez votre code' : 'Écrire un message'} className={`input field-sizing-content max-h-48 min-h-10 max-md:max-h-32 max-md:min-h-11 min-w-0 flex-1 resize-none ${code ? 'font-mono text-meta' : 'rounded-[1.25rem] px-4'}`} />
        <button className="rond enabled:bg-accent-plein enabled:text-white enabled:hover:bg-[#1d4ed8] disabled:text-muted" aria-label="Envoyer" title="Envoyer" disabled={busy || !contenu.trim()}><Icon name="envoyer" className="size-5" /></button>
      </div>
      {error && <p role="alert" className="erreur">{error}</p>}
    </form>
  )
}
