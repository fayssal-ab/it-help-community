import { imageUrl } from '../../api/problemes'
import type { Piece } from '../../types'
import { taille } from '../../utils/format'

const extension = (nom: string) => nom.split('.').pop()!.slice(0, 4).toUpperCase()

/** Une feuille cornée qui porte l'extension : on reconnaît un journal d'une archive sans lire le nom. */
export function Feuille({ nom }: { nom: string }) {
  return (
    <svg viewBox="0 0 32 38" aria-hidden="true" className="h-9 w-[30px] shrink-0">
      <path d="M4 1h17l10 10v23a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3z" className="fill-fond stroke-line-2" strokeWidth="1.500" />
      <path d="M21 1v7a3 3 0 0 0 3 3h7" className="fill-surface-2 stroke-line-2" strokeWidth="1.500" strokeLinejoin="round" />
      <rect x="1" y="19" width="30" height="12" className="fill-p-bleu" />
      <text x="16" y="28" textAnchor="middle" className="fill-fond font-mono" fontSize="8.500" fontWeight="700">{extension(nom)}</text>
    </svg>
  )
}

/** Fichiers joints : journaux, configurations, archives. Le navigateur les télécharge, il ne les ouvre pas. */
export default function Pieces({ pieces }: { pieces?: Piece[] }) {
  if (!pieces?.length) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {pieces.map((p) => (
        <li key={p.chemin} className="max-w-full min-w-0">
          <a href={imageUrl(p.chemin)} download={p.nom} title={`Télécharger ${p.nom}`} className="group flex items-center gap-3 rounded-lg bg-surface-2 py-2 pr-4 pl-3 transition-colors hover:bg-line">
            <Feuille nom={p.nom} />
            <span className="min-w-0"><span className="block truncate text-sm font-medium group-hover:underline">{p.nom}</span><span className="meta block text-ink-2">{taille(p.taille)}</span></span>
          </a>
        </li>
      ))}
    </ul>
  )
}
