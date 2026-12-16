import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { api, slots, type Reading } from './api'

export type Draft = Reading | Pick<Reading, 'date' | 'slot'>

interface Props {
  initial: Draft
  today: string
  onSave: (date: string) => void
  onClose: () => void
}

export default function ReadingForm({ initial, today, onSave, onClose }: Props) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const editing = 'id' in initial
  const path = editing ? '/readings/' + initial.id : '/readings'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const date = String(form.get('date'))
    const slot = Number(form.get('slot'))
    const value = Number(form.get('value'))

    if (!deleting) {
      if (!date) return setError('Choose a date.')
      if (date > today) return setError('Date cannot be in the future.')
      if (!form.get('value')) return setError('Please enter a glucose value.')
      if (!Number.isInteger(value) || value < 40 || value > 600) {
        return setError('Enter a whole number between 40 and 600 mg/dl.')
      }
    }
    setBusy(true)
    try {
      if (deleting) await api(path, 'DELETE')
      else await api(path, editing ? 'PUT' : 'POST', { date, slot, value })
      onSave(deleting ? initial.date : date)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <form noValidate onSubmit={submit} className="editor">
      <div className="row">
        <h2>{deleting ? 'Delete reading?' : editing ? 'Edit reading' : 'Add reading'}</h2>
        <button type="button" className="icon" aria-label="Close" onClick={onClose} disabled={busy}>
          <X />
        </button>
      </div>
      {deleting ? (
        <p>This will remove the reading from all reports.</p>
      ) : (
        <>
          <label>
            Date
            <input name="date" type="date" defaultValue={initial.date} max={today} />
          </label>
          <label>
            Time slot
            <select name="slot" defaultValue={initial.slot}>
              {slots.map((slot, index) => (
                <option key={slot} value={index}>
                  {slot}
                </option>
              ))}
            </select>
          </label>
          <label>
            Glucose value (mg/dl)
            <input
              type="number"
              inputMode="numeric"
              autoFocus
              name="value"
              placeholder="40 – 600"
              defaultValue={editing ? initial.value : ''}
            />
          </label>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="row actions">
        {editing && (
          <button
            type="button"
            disabled={busy}
            className="danger"
            onClick={() => {
              setDeleting(!deleting)
              setError('')
            }}
          >
            {deleting ? 'Cancel' : 'Delete'}
          </button>
        )}
        <button className={deleting ? 'primary remove' : 'primary'} disabled={busy}>
          {deleting ? 'Confirm delete' : 'Save reading'}
        </button>
      </div>
    </form>
  )
}
