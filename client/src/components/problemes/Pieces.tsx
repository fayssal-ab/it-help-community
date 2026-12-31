import { imageUrl } from '../../api/problemes'
import type { Piece } from '../../types'
import { taille } from '../../utils/format'
import { Icon } from '../Icon'

/** Fichiers joints : journaux, configurations, archives. Le navigateur les télécharge, il ne les ouvre pas. */
export default function Pieces({ pieces }: { pieces?: Piece[] }) {
  if (!pieces?.length) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {pieces.map((p) => (
        <li key={p.chemin} className="min-w-0">
          <a href={imageUrl(p.chemin)} download={p.nom} className="flex items-center gap-2 rounded-md border border-line px-2.5 py-1.5 text-[13px] hover:border-line-2 hover:bg-surface-2">
            <Icon name="fichier" className="size-4 text-muted" /><span className="truncate font-mono text-[12.5px]">{p.nom}</span><span className="whitespace-nowrap text-muted">{taille(p.taille)}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
