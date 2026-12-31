/** Messages et code échangés dans un salon. */
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { messageErreur } from '../../api/erreurs'
import { envoyerMessage } from '../../api/salons'
import type { MessageSalon, Salon } from '../../types'
import { dateHeure } from '../../utils/format'
import Code from '../Code'
import { Icon } from '../Icon'
import Texte from '../Texte'
import { Avatar, Membre } from '../ui'

// Même liste que server/src/models/Salon.js
const LANGAGES = ['texte', 'bash', 'powershell', 'javascript', 'typescript', 'python', 'java', 'c', 'php', 'sql', 'json', 'yaml', 'html', 'css']
const CINQ_MINUTES = 5 * 60_000

interface Props { salon: Salon; messages: MessageSalon[]; peutEcrire: boolean; onEnvoi: () => Promise<void>; onAjouter: (code: string, langage: string) => void }

/** Même auteur, à moins de cinq minutes : on ne répète ni l'avatar ni le nom. */
const suite = (m: MessageSalon, avant?: MessageSalon) =>
  Boolean(avant && avant.type !== 'SYSTEME' && avant.auteur?._id === m.auteur?._id && Date.parse(m.createdAt) - Date.parse(avant.createdAt) < CINQ_MINUTES)

export default function Echanges({ salon, messages, peutEcrire, onEnvoi, onAjouter }: Props) {
  const zone = useRef<HTMLDivElement>(null)
  const enBas = useRef(true)
  // Rester en bas quand un message arrive, sauf si le membre relit l'historique
  useLayoutEffect(() => {
    if (enBas.current && zone.current) zone.current.scrollTop = zone.current.scrollHeight
  }, [messages])

  return (
    <>
      <div ref={zone} tabIndex={0} role="log" aria-label="Échanges" className="min-h-0 flex-1 overflow-y-auto px-4 py-3" onScroll={(e) => { const z = e.currentTarget; enBas.current = z.scrollHeight - z.scrollTop - z.clientHeight < 60 }}>
        <details className="mb-3 rounded-md border border-line bg-surface px-3 py-2">
          <summary className="text-sm font-medium">Relire la question</summary>
          <Texte className="pt-2 text-sm">{salon.probleme.description}</Texte>
          {salon.probleme.systeme && <p className="meta mt-2">{salon.probleme.systeme}</p>}
        </details>
        {messages.map((m, i) => {
          if (m.type === 'SYSTEME') return <p key={m._id} className="meta py-1.5">{m.auteur ? `${m.auteur.prenom} ${m.auteur.nom}` : 'Un ancien membre'} {m.contenu}</p>
          const groupe = suite(m, messages[i - 1])
          return (
            <div key={m._id} className={`flex gap-2.5 ${groupe ? 'mt-1' : 'mt-3'}`}>
              <span className="w-7 shrink-0">{!groupe && <Avatar user={m.auteur} taille="sm" />}</span>
              <div className="min-w-0 flex-1">
                {!groupe && <p className="flex items-center gap-2 text-sm"><Membre auteur={m.auteur} /><time className="meta" dateTime={m.createdAt}>{dateHeure(m.createdAt)}</time></p>}
                {m.type === 'CODE'
                  ? <div className="my-1"><Code code={m.contenu} langage={m.langage}>{peutEcrire && <button type="button" className="font-medium hover:text-accent" onClick={() => onAjouter(m.contenu, m.langage)}>Ajouter à la solution</button>}</Code></div>
                  : <Texte className="text-sm">{m.contenu}</Texte>}
              </div>
            </div>
          )
        })}
      </div>
      {peutEcrire ? <Saisie salon={salon._id} onEnvoi={async () => { enBas.current = true; await onEnvoi() }} />
        : salon.statut === 'OUVERT' && <p className="meta border-t border-line px-4 py-3">Rejoignez le salon pour écrire.</p>}
    </>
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
    <form onSubmit={envoyer} className="border-t border-line px-4 py-3">
      <label htmlFor={id} className="sr-only">{code ? 'Code' : 'Message'}</label>
      <textarea id={id} ref={champ} rows={code ? 5 : 1} maxLength={code ? 10000 : 4000} value={contenu} readOnly={busy} onChange={(e) => setContenu(e.target.value)} onKeyDown={clavier}
        placeholder={code ? 'Collez votre code' : 'Écrire un message'} className={`input field-sizing-content max-h-48 min-h-9 resize-none ${code ? 'font-mono text-[13px]' : ''}`} />
      {error && <p role="alert" className="erreur">{error}</p>}
      <div className="mt-2 flex items-center gap-2">
        <button type="button" className="geste -ml-2" aria-pressed={code} onClick={() => { actif.current = true; setCode(!code) }}><Icon name="code" />Code</button>
        {code && <select aria-label="Langage" className="rounded border border-line bg-fond px-2 py-1 text-[13px]" value={langage} onChange={(e) => setLangage(e.target.value)}>{LANGAGES.map((l) => <option key={l}>{l}</option>)}</select>}
        <span className="meta ml-auto max-sm:hidden">{code ? 'Ctrl Entrée pour envoyer' : 'Entrée pour envoyer'}</span>
        <button className="btn btn-petit btn-plein max-sm:ml-auto" disabled={busy || !contenu.trim()}>Envoyer</button>
      </div>
    </form>
  )
}
