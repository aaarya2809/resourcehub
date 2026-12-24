import { useRef, useState } from 'react'
import { useResources } from '../../hooks/useResources'

function Options({ admin, history, choose }) {
  const [text, setText] = useState('')
  const [query, setQuery] = useState({ page: 1 })
  const { data, loading, error, retry } = useResources({
    ...query, limit: 12, status: admin ? 'all' : 'active'
  })
  function search() {
    const term = text.trim()
    setQuery(term ? { search: term, page: 1 } : { page: 1 })
  }
  return <>
    <label>Resource name or location
      <input type="search" autoFocus maxLength={120} value={text}
        onChange={event => setText(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter') {
            event.preventDefault()
            search()
          }
        }} />
    </label>
    <button type="button" onClick={search}>Search resources</button>
    {loading && <p role="status">Loading resources…</p>}
    {error && <p role="alert">Could not load resources. <button type="button" onClick={retry}>Retry</button></p>}
    {data && <>
      <p role="status">{data.items.length ? 'Resource page '+query.page+' of '+data.totalPages : 'No matching resources'}</p>
      <ul className="divide-y divide-indigo-100 max-h-60 overflow-auto">
        {data.items.map(item => {
          const name = [item.name, item.location, item.isActive === false && 'Inactive'].filter(Boolean).join(' · ')
          return <li key={item._id}><button className="text-left" type="button"
            onClick={() => choose({ id: item._id, name })}>{name}</button></li>
        })}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={query.page <= 1}
          onClick={() => setQuery({...query,page:query.page-1})}>Previous resources</button>
        <button type="button" disabled={query.page >= data.totalPages}
          onClick={() => setQuery({...query,page:query.page+1})}>Next resources</button>
      </div>
    </>}
    {!!history.length && <fieldset>
      <legend className="font-semibold">From current results</legend>
      {history.map(({id,name}) => <button key={id} type="button" className="block text-left"
        onClick={() => choose({id,name})}>{name} · {id}</button>)}
    </fieldset>}
  </>
}

export default function ResourceSelector({ admin, history = [], value, onChange }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  function close() {
    setOpen(false)
    trigger.current.focus()
  }
  function choose(item) {
    onChange(item)
    close()
  }
  return <fieldset className="relative text-sm" aria-label="Choose resource" onKeyDown={event => {
    if (open && event.key === 'Escape') {
      event.preventDefault()
      close()
    }
  }}>
    <legend className="font-medium">Resource</legend>
    <input type="hidden" name="resourceId" value={value?.id || ''} />
    <button aria-label={'Resource · '+(value?.name || 'All resources')} ref={trigger} type="button" className="w-full rounded-lg border border-slate-300 p-2 text-left"
      aria-expanded={open} onClick={() => setOpen(!open)}>{value?.name || 'All resources'} ▾</button>
    {value && <button type="button" onClick={() => choose(null)}>Clear resource</button>}
    {open && <div className="mt-2 rounded-xl border border-indigo-200 p-3 bg-white shadow-lg">
      <Options key={String(admin)} admin={admin} history={history} choose={choose} />
    </div>}
  </fieldset>
}
