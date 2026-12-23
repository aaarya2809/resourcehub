import { useState } from 'react'
import { categories } from '../../services/resourceService'

export default function ResourceForm({ item = {}, save, busy }) {
  const [errors, setErrors] = useState({})
  function submit(event) {
    event.preventDefault()
    if (busy) return
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const errors = {}
    for (const name of ['name','location','description']) {
      values[name] = values[name].trim()
      if (!values[name]) errors[name] = 'Enter a '+name
    }
    const capacity = Number(values.capacity)
    if (!Number.isSafeInteger(capacity) || capacity < 1) errors.capacity = 'Enter a positive whole number'
    const amenities = values.amenities ? values.amenities.split('\n') : []
    if (amenities.some(a => !a.trim() || a.trim().length > 80 || /\p{Cc}/u.test(a)) ||
        amenities.length > 20 || new Set(amenities.map(a => a.trim().toLowerCase())).size !== amenities.length) {
      errors.amenities = 'Use up to 20 distinct nonblank lines of 80 characters each, without control characters.'
    }
    setErrors(errors)
    if (!Object.keys(errors).length) save({ ...values, capacity, amenities: amenities.map(a => a.trim()) })
  }
  const field = name => ({ name, id: 'resource-'+name, defaultValue: item[name] ?? '',
    'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? name+'-error' : undefined })
  return <form noValidate onSubmit={submit}>
    <fieldset className="grid gap-3" disabled={busy}>
      {Object.entries({
        Name: <input {...field('name')} maxLength={120} />,
        Category: <select {...field('category')} defaultValue={item.category || categories[0]}>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>,
        Location: <input {...field('location')} maxLength={120} />,
        Capacity: <input {...field('capacity')} type="number" min="1" />,
        Description: <textarea {...field('description')} maxLength={2000} />,
        Amenities: <textarea {...field('amenities')} placeholder="One per line" defaultValue={item.amenities?.join('\n') || ''} />
      }).map(([label, input]) => {
        const name = input.props.name
        return <div key={name}>
          <label htmlFor={input.props.id}>{label}</label>{input}
          {errors[name] && <p role="alert" className="text-red-700" id={name+'-error'}>{errors[name]}</p>}
        </div>
      })}
      <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
    </fieldset>
  </form>
}
