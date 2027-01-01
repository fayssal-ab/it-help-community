import { taille } from '../../utils/format'
import { Icon } from '../Icon'
import { EXTENSIONS_PIECES, MAX } from './fichiers'
import { Feuille } from './Pieces'
import ZoneDepot from './ZoneDepot'

interface Props { pieces: File[]; refus: string[]; onAjouter: (fichiers: File[]) => void; onRetirer: (index: number) => void }

export default function ChampPieces({ pieces, refus, onAjouter, onRetirer }: Props) {
  return (
    <div role="group" aria-label="Fichiers" className="space-y-2.5">
      <span className="label">Fichiers ({pieces.length}/{MAX})</span>
      {pieces.length > 0 && (
        <ul className="space-y-1.5">
          {pieces.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-lg bg-surface-2 py-2 pr-2 pl-3 text-sm">
              <Feuille nom={f.name} /><span className="min-w-0 flex-1"><span className="block truncate font-medium">{f.name}</span><span className="block text-meta text-ink-2">{taille(f.size)}</span></span>
              <button type="button" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-line max-md:size-11" aria-label={`Retirer ${f.name}`} title="Retirer" onClick={() => onRetirer(i)}><Icon name="x" className="size-4" /></button>
            </li>
          ))}
        </ul>
      )}
      {pieces.length < MAX && <ZoneDepot titre={<><span className="max-md:hidden">Déposez un journal ou une configuration</span><span className="md:hidden">Joindre un journal ou une configuration</span></>} aide="Texte, PDF ou ZIP, 5 Mo maximum. Retirez les mots de passe avant d'envoyer." accept={EXTENSIONS_PIECES.join(',')} dessin={<span className="flex -space-x-2.5"><Feuille nom=".conf" /><Feuille nom=".log" /></span>} onFichiers={onAjouter} />}
      {refus.length > 0 && <ul role="alert" className="erreur">{refus.map((m, i) => <li key={i} className="break-words">{m}</li>)}</ul>}
    </div>
  )
}
