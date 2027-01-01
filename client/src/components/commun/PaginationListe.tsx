import type { Pagination } from '../../types'
import { Icon } from '../Icon'

/** La première, la dernière et les voisines de la page courante ; `null` pour un saut. */
function numeros(page: number, pages: number) {
  const visibles = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
  return visibles.flatMap((n, i) => (i && n - visibles[i - 1] > 1 ? [null, n] : [n]))
}

export default function PaginationListe({ pagination: { page, pages }, onPage }: { pagination: Pagination; onPage: (page: number) => void }) {
  if (pages <= 1) return null
  const bouton = 'grid size-10 max-md:size-11 place-items-center rounded-lg text-sm font-medium transition-colors hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-35'
  return (
    <nav aria-label="Pagination" className="carte flex items-center justify-between gap-2 p-1.5">
      <button type="button" className={bouton} aria-label="Page précédente" disabled={page <= 1} onClick={() => onPage(page - 1)}><Icon name="chevron-droit" className="size-5 rotate-180" /></button>
      <ol className="flex items-center gap-1">
        {numeros(page, pages).map((n, i) => (
          <li key={n ?? `saut${i}`}>
            {n === null ? <span className="px-1 text-muted">…</span>
              : <button type="button" aria-label={`Page ${n} sur ${pages}`} aria-current={n === page ? 'page' : undefined} className={`${bouton} tabular-nums ${n === page ? 'bg-accent-fond text-accent hover:bg-accent-fond' : 'text-ink-2'}`} onClick={() => onPage(n)}>{n}</button>}
          </li>
        ))}
      </ol>
      <button type="button" className={bouton} aria-label="Page suivante" disabled={page >= pages} onClick={() => onPage(page + 1)}><Icon name="chevron-droit" className="size-5" /></button>
    </nav>
  )
}
