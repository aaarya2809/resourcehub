import { useEffect, useRef } from 'react'

export default function ConfirmDialog({ title, children, close, busy, drawer }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    const trigger = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      trigger?.focus()
    }
  }, [])
  return <dialog ref={ref} aria-label={title} aria-busy={!!busy} onCancel={event => {
    event.preventDefault()
    if (!busy) close()
  }} className={'overflow-y-auto shadow-xl bg-white text-slate-900 p-6 backdrop:bg-slate-950/50 ' +
    (drawer ? 'h-dvh max-h-none w-72' : 'm-auto rounded-2xl w-md max-w-[94vw]')}>
    <div className="flex justify-between gap-4 mb-5">
      <h2 className="font-bold text-xl">{title}</h2>
      <button type="button" disabled={busy} onClick={close}>{drawer ? 'Close' : 'Cancel'}</button>
    </div>
    {children}
  </dialog>
}
