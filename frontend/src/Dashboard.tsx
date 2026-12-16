import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ChartNoAxesColumn,
  Coffee,
  Moon,
  Pencil,
  Plus,
  Sun,
  Sunrise,
} from 'lucide-react'
import ReadingForm, { type Draft } from './ReadingForm'
import Trend from './Trend'
import { api, formatDate, slots, type Report, type User } from './api'

const periods = { daily: 'Daily', monthToDate: 'Month to date', monthly: 'Previous month' }
type Period = keyof typeof periods
type Reports = Record<Period, Report>
const icons = [Sunrise, Coffee, Sun, Moon]

function Summary({ report }: { report: Report }) {
  const metrics = [
    { label: 'Average', value: report.average?.toFixed(1), Icon: Activity },
    { label: 'Highest', value: report.highest, Icon: ArrowUp },
    { label: 'Lowest', value: report.lowest, Icon: ArrowDown },
    { label: 'Readings', value: report.count, Icon: ChartNoAxesColumn },
  ]
  return (
    <div className="metrics">
      {metrics.map(({ label, value, Icon }) => (
        <div key={label}>
          <span>
            <Icon />
            {label}
          </span>
          <strong>{value ?? '—'}</strong>
          {label !== 'Readings' && <small>mg/dl</small>}
        </div>
      ))}
    </div>
  )
}

interface Props {
  user: User
  patient?: Pick<User, 'id' | 'name'>
}

export default function Dashboard({ user, patient }: Props) {
  const [date, setDate] = useState(user.today)
  const [period, setPeriod] = useState<Period>('daily')
  const [reports, setReports] = useState<Reports>()
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<Draft>()
  const [revision, setRevision] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    let active = true
    const query = new URLSearchParams({ date })
    if (patient) query.set('patientId', patient.id)
    api<Reports>('/reports?' + query)
      .then((data) => {
        if (active) setReports(data)
      })
      .catch((err) => {
        if (!active) return
        setReports(undefined)
        setError(err.message)
      })
    return () => {
      active = false
    }
  }, [date, revision, patient])

  function reload(day: string) {
    setError('')
    setReports(undefined)
    setDate(day)
    setRevision((n) => n + 1)
  }

  function edit(reading: Draft) {
    setDraft(reading)
    dialog.current?.showModal()
  }

  const report = reports?.[period]
  const daily = reports?.daily.readings ?? []
  const nextSlot = slots.findIndex((_, index) => !daily.some((r) => r.slot === index))

  return (
    <main className="wrap dashboard">
      <div className="row heading">
        <div>
          <div className="eyebrow">Glucose overview</div>
          <h1>
            {patient ? (
              patient.name
            ) : (
              <>
                Hello, <em>{user.name.split(' ')[0]}</em>
              </>
            )}
          </h1>
        </div>
        <div className="tools">
          <input
            aria-label="Report date"
            type="date"
            max={user.today}
            value={date}
            onChange={(event) => {
              if (event.target.validity.valid && event.target.value) reload(event.target.value)
            }}
          />
          {!patient && (
            <button className="primary" onClick={() => edit({ date, slot: Math.max(nextSlot, 0) })}>
              <Plus /> Add reading
            </button>
          )}
        </div>
      </div>
      <div className="panel overview">
        <div className="row filters">
          <div className="tabs">
            {Object.entries(periods).map(([key, title]) => (
              <button key={key} aria-pressed={period === key} onClick={() => setPeriod(key as Period)}>
                {title}
              </button>
            ))}
          </div>
          {report && (
            <span>
              {formatDate(report.from)}
              {period !== 'daily' && ' – ' + formatDate(report.to)}
            </span>
          )}
        </div>
        {report ? (
          <Summary report={report} />
        ) : (
          <p role="status">
            {error || 'Loading report…'} {error && <button onClick={() => reload(date)}>Retry</button>}
          </p>
        )}
        {report && period !== 'daily' && <Trend report={report} />}
      </div>
      {report && (
        <section className="panel readings">
          <div className="row">
            <h2>{period === 'daily' ? 'Daily readings' : 'Glucose readings'}</h2>
            {period === 'daily' && <span>{daily.length} of 4 logged</span>}
          </div>
          {!report.count && <p>No readings yet for this period.</p>}
          {period === 'daily'
            ? slots.map((slot, index) => {
                const record = daily.find((r) => r.slot === index)
                const Icon = icons[index]
                return (
                  <div key={slot} className="row entry">
                    <span>
                      <Icon />
                      {slot}
                    </span>
                    <div className="tools">
                      {record && (
                        <span>
                          <b>{record.value}</b> mg/dl
                        </span>
                      )}
                      {patient && !record && '—'}
                      {!patient && (
                        <button
                          className="icon"
                          aria-label={(record ? 'Edit ' : 'Add ') + slot}
                          onClick={() => edit(record ?? { date, slot: index })}
                        >
                          {record ? <Pencil /> : <Plus />}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            : report.readings.map((record) => (
                <div key={record.id} className="row entry">
                  <span>
                    {formatDate(record.date)} · {slots[record.slot]}
                  </span>
                  <b>{record.value} mg/dl</b>
                </div>
              ))}
        </section>
      )}
      <dialog ref={dialog} aria-label="Reading editor" onClose={() => setDraft(undefined)}>
        {draft && (
          <ReadingForm
            initial={draft}
            today={user.today}
            onClose={() => dialog.current?.close()}
            onSave={(day) => {
              dialog.current?.close()
              setPeriod('daily')
              reload(day)
            }}
          />
        )}
      </dialog>
    </main>
  )
}
