import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Copy, Users, X } from 'lucide-react'
import { api, type User } from './api'
import Dashboard from './Dashboard'

type Connection = Pick<User, 'id' | 'name'>

function useConnections() {
  const [people, setPeople] = useState<Connection[]>([])
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    api<Connection[]>('/care')
      .then((list) => {
        if (active) setPeople(list)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [refresh])

  function reload() {
    setError('')
    setRefresh((n) => n + 1)
  }

  return { people, error, setError, reload }
}

export function DoctorView({ user }: { user: User }) {
  const { people, error, reload } = useConnections()
  const [selected, setSelected] = useState('')
  const [copyLabel, setCopyLabel] = useState('Copy')
  const patient = people.find((p) => p.id === selected) ?? people[0]

  async function copy() {
    try {
      await navigator.clipboard.writeText(user.id)
      setCopyLabel('Copied')
    } catch {
      setCopyLabel('Select the code to copy')
    }
  }

  return (
    <>
      <section className="wrap panel care">
        <div className="row">
          <h2>Patient reports</h2>
          <button onClick={reload}>Refresh list</button>
        </div>
        <p>Give patients your doctor code so they can share their reports.</p>
        <div className="tools">
          <code>{user.id}</code>
          <button onClick={copy}>
            <Copy />
            {copyLabel}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        {patient ? (
          <label>
            Viewing reports for
            <select value={patient.id} onChange={(event) => setSelected(event.target.value)}>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.id.slice(0, 8)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p>No patients have shared reports yet.</p>
        )}
      </section>
      {patient && <Dashboard key={patient.id} user={user} patient={patient} />}
    </>
  )
}

export function Sharing() {
  const dialog = useRef<HTMLDialogElement>(null)
  const { people, error, setError, reload } = useConnections()

  async function share(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const doctorId = String(new FormData(form).get('code')).trim()
    try {
      await api('/care', 'POST', { doctorId })
      form.reset()
      reload()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function revoke(id: string) {
    try {
      await api('/care/' + id, 'DELETE')
      reload()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <>
      <button onClick={() => dialog.current?.showModal()}>
        <Users />
        Share reports
      </button>
      <dialog ref={dialog} aria-label="Share reports">
        <div className="row">
          <h2>Share reports</h2>
          <button className="icon" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          Only use a code from a doctor you trust. Sharing gives them read-only access to all your past
          and future reports until you remove them.
        </p>
        <form onSubmit={share}>
          <label>
            Doctor code
            <input name="code" required placeholder="Paste code" />
          </label>
          <button className="primary">Share with doctor</button>
        </form>
        {error && <p role="alert">{error}</p>}
        {people.map((person) => (
          <div className="row entry" key={person.id}>
            <span>{person.name}</span>
            <button className="danger" onClick={() => revoke(person.id)}>
              Remove
            </button>
          </div>
        ))}
      </dialog>
    </>
  )
}
