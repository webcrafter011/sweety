import { formatDate, slots, type Report } from './api'

export default function Trend({ report }: { report: Report }) {
  if (!report.count) return null

  const values = report.readings.map(r => r.value)
  const floor = Math.floor(Math.min(...values) / 20) * 20 - 10
  const ceiling = Math.ceil(Math.max(...values) / 20) * 20 + 10
  const days = Number(report.to.slice(-2))
  const points = report.readings.map(({ date, slot, value, id }) => {
    const day = Number(date.slice(-2))
    return {
      id,
      x: 50 + (day - 1 + (slot + 0.5) / 4) * 734 / days,
      y: 20 + (ceiling - value) * 144 / (ceiling - floor),
      label: `${formatDate(date)}, ${slots[slot]} · ${value} mg/dl`,
    }
  })

  return (
    <figure className="trend">
      <figcaption>Glucose trend <small>mg/dl</small></figcaption>
      <div>
        <svg viewBox="0 0 800 204" role="img" aria-label="Glucose readings by day of month. Values listed below.">
          {[ceiling, (ceiling + floor) / 2, floor].map((tick, i) =>
            <g key={tick} transform={`translate(0 ${20 + i * 72})`}>
              <text x="0" y="5">{tick}</text>
              <path d="M50 0h734" stroke="var(--line)" strokeDasharray="5 5" />
            </g>)}
          {Array.from({ length: days }, (_, i) => i + 1)
            .filter(day => day === days || ((day - 1) % 5 === 0 && days - day > 2))
            .map(day => <text key={day} x={50 + (day - .5) * 734 / days} y="194" textAnchor="middle">{day}</text>)}
          <polyline points={points.map(p => p.x + ',' + p.y).join(' ')} fill="none"
            stroke="var(--blue)" strokeLinejoin="round" strokeWidth="2.5" />
          {points.map(point =>
            <circle key={point.id} cx={point.x} cy={point.y} r="4" strokeWidth="2.5"
              stroke="var(--blue)" fill="var(--paper)">
              <title>{point.label}</title>
            </circle>)}
        </svg>
      </div>
    </figure>
  )
}
