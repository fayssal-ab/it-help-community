import type { Pagination } from '../../types'

export default function PaginationListe({ pagination: { page, pages }, onPage }: { pagination: Pagination; onPage: (page: number) => void }) {
  if (pages <= 1) return null
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 px-4 py-4">
      <button type="button" className="btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>Précédent</button>
      <span className="meta">Page {page} sur {pages}</span>
      <button type="button" className="btn" disabled={page >= pages} onClick={() => onPage(page + 1)}>Suivant</button>
    </nav>
  )
}
