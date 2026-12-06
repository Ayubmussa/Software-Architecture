export default function PaginationControls({
  page,
  pageSize,
  total,
  loading,
  onPageChange,
}: {
  page: number
  pageSize: number
  total: number
  loading?: boolean
  onPageChange: (page: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (total <= pageSize && totalPages <= 1) return null

  const firstVisible = Math.max(1, page - 2)
  const lastVisible = Math.min(totalPages, firstVisible + 4)
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(total, page * pageSize)

  return (
    <div className="pagination-bar">
      <span className="pagination-summary">
        Showing {start}-{end} of {total}
      </span>
      <div className="pagination-actions">
        <button type="button" className="btn-secondary" disabled={loading || page <= 1} onClick={() => onPageChange(page - 1)}>
          Prev
        </button>
        {Array.from({ length: lastVisible - firstVisible + 1 }, (_, idx) => firstVisible + idx).map((p) => (
          <button
            key={p}
            type="button"
            className={p === page ? 'btn-secondary active' : 'btn-ghost'}
            disabled={loading || p === page}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}
        <button type="button" className="btn-secondary" disabled={loading || page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next
        </button>
      </div>
    </div>
  )
}
