interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const clamped = Math.min(totalPages, 500); // TMDB caps at 500 pages

  const pages: (number | '...')[] = [];
  if (clamped <= 7) {
    for (let i = 1; i <= clamped; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(clamped - 1, page + 1); i++) {
      pages.push(i);
    }
    if (page < clamped - 2) pages.push('...');
    pages.push(clamped);
  }

  return (
    <nav className="pagination" aria-label="Page navigation">
      <button
        className="pagination-btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        ‹
      </button>

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className="pagination-ellipsis">…</span>
        ) : (
          <button
            key={p}
            className={`pagination-btn ${p === page ? 'active' : ''}`}
            onClick={() => onPageChange(p as number)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </button>
        )
      )}

      <button
        className="pagination-btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= clamped}
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
}
