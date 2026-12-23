import { useCatalogue } from '../hooks/useResources'
import ResourceFilters from '../components/resources/ResourceFilters'
import ResourceCard from '../components/resources/ResourceCard'
import Pagination from '../components/common/Pagination'

export default function Resources() {
  const list = useCatalogue()
  const { data, loading, error, retry } = list
  return <>
    <h1>Resources</h1>
    <ResourceFilters filters={list.filters} apply={list.apply} clear={list.clear} />
    {loading && <p role="status">Loading…</p>}
    {error && <p role="alert">Could not load resources. <button onClick={retry}>Retry</button></p>}
    {data && <>
      {!data.items.length && <p>No matching resources</p>}
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {data.items.map(item => <ResourceCard key={item._id} item={item} search={list.search} />)}
      </div>
      <Pagination data={data} change={list.change} />
    </>}
  </>
}
