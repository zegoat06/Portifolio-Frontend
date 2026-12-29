import { Button } from './Button.jsx'

export function Pagination({ total, page = 1, pageSize = 10, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(total, page * pageSize)

  return (
    <div className="nb-pagination">
      <div className="nb-pagination__info">
        Showing {start}–{end} of {total} {total === 1 ? 'record' : 'records'}
      </div>
      <div className="nb-pagination__controls">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange?.(page - 1)}
        >
          ‹ Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange?.(page + 1)}
        >
          Next ›
        </Button>
      </div>
    </div>
  )
}
