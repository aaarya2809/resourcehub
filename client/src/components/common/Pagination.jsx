export default function Pagination({ data, change }) {
  const { total, totalPages, page } = data
  return <nav aria-label="Pages" className="border-t border-slate-200 pt-3 flex flex-wrap gap-4 items-center">
    <span aria-live="polite">{total} results</span>
    {totalPages > 0 && <>
      <button disabled={page <= 1} onClick={() => change('page', page - 1)}>Previous</button>
      <span aria-live="polite" className="tabular-nums">Page {page} of {totalPages}</span>
      <button disabled={page >= totalPages} onClick={() => change('page', page + 1)}>Next</button>
    </>}
  </nav>
}
