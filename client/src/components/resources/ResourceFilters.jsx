import { categories } from '../../services/resourceService'

export default function ResourceFilters({ filters, apply, clear, admin }) {
  const field = name => ({ name, defaultValue: filters[name] || '' })
  return <form key={JSON.stringify(filters)} onSubmit={apply} aria-label="Filters" className="panel grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    <label>Search<input type="search" placeholder="Name or location" maxLength={120} {...field('search')} /></label>
    <label>Category<select {...field('category')}>
      <option value="">All categories</option>
      {categories.map(c => <option key={c}>{c}</option>)}
    </select></label>
    <label>Location<input placeholder="Exact location" maxLength={120} {...field('location')} /></label>
    <label>Minimum capacity<input type="number" min="1" {...field('minCapacity')} /></label>
    {admin && <label>Status<select {...field('status')}>
      <option value="all">All</option><option value="active">Active</option><option value="inactive">Inactive</option>
    </select></label>}
    <div className="flex flex-wrap gap-4 items-end">
      <button className="primary">Apply filters</button>
      <button type="button" onClick={e => { e.currentTarget.form.reset(); clear() }}>Clear</button>
    </div>
  </form>
}
