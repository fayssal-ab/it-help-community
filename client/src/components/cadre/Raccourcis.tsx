import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../Icon'
import { LIENS } from './liens'
import { toucheSeule } from './touches'

const GENERAUX: [string[], string][] = [
  [['Ctrl', 'K'], 'Rechercher'], [['/'], 'Rechercher'], [['P'], 'Publier'], [['?'], 'Afficher cette aide'], [['Échap'], 'Fermer un menu ou une fenêtre'],
]

export default function Raccourcis({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [actifs, setActifs] = useState(toucheSeule.lire)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="titre-raccourcis" onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }}
      className="m-auto w-[calc(100%-1.5rem)] max-w-xl rounded-xl bg-fond p-0 text-ink shadow-menu">
      <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-5"><h2 id="titre-raccourcis" className="titre-carte">Raccourcis clavier</h2><button type="button" className="geste size-10 justify-center" aria-label="Fermer" onClick={onClose}><Icon name="x" className="size-5" /></button></div>
      <div className="grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2">
        <Liste titre="Partout" lignes={GENERAUX} />
        <Liste titre="Aller à" lignes={LIENS.flatMap((l): [string[], string][] => (l.touche ? [[['G', l.touche.toUpperCase()], l.label]] : []))} />
      </div>
      <label className="flex cursor-pointer items-center gap-2.5 border-t border-line px-5 py-3.5 text-sm">
        <input type="checkbox" className="size-4 accent-accent-plein" checked={actifs} onChange={(e) => { toucheSeule.ecrire(e.target.checked); setActifs(e.target.checked) }} />
        Activer les raccourcis à une touche
      </label>
    </dialog>
  )
}

function Liste({ titre, lignes }: { titre: string; lignes: [string[], string][] }) {
  return (
    <section>
      <h3 className="titre-section mb-2">{titre}</h3>
      <dl className="space-y-1.5 text-sm">
        {lignes.map(([touches, action]) => (
          <div key={touches.join()} className="flex items-center justify-between gap-3">
            <dt className="order-2 flex shrink-0 items-center gap-1">{touches.map((t, i) => <Fragment key={t}>{i > 0 && <span className="text-note text-muted">{touches[0] === 'G' ? 'puis' : '+'}</span>}<kbd className="grid min-w-6 place-items-center rounded-md border border-b-2 border-line-2 bg-surface px-1.5 py-0.5 font-sans text-note font-medium">{t}</kbd></Fragment>)}</dt>
            <dd className="text-ink-2">{action}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
