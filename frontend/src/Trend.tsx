import { formatDate, slots, type Report } from './api'

export default function Trend({ report }: { report: Report }) {
  if (!report.count) return null

  const values = report.readings.map((r) => r.value)
  const floor = Math.floor(Math.min(...values) / 20) * 20 - 10
  const ceiling = Math.ceil(Math.max(...values) / 20) * 20 + 10
  const days = Number(report.to.slice(-2))
  const points = report.readings.map(({ date, slot, value, id }) => {
    const day = Number(date.slice(-2))
    return {
      id,
      x: ((day - 1 + (slot + 0.5) / 4) * 100) / days,
      y: ((ceiling - value) * 100) / (ceiling - floor),
      label: `${formatDate(date)}, ${slots[slot]} · ${value} mg/dl`,
    }
  })
  const ticks = Array.from({ length: days }, (_, i) => i + 1).filter(
    (day) => day === days || ((day - 1) % 5 === 0 && days - day > 2),
  )

  return (
    <figure className="trend">
      <figcaption>
        Glucose trend <small>mg/dl</small>
      </figcaption>
      <svg role="img" aria-label="Glucose readings by day of month. Values listed below.">
        {[ceiling, (ceiling + floor) / 2, floor].map((tick, index) => (
          <g key={tick}>
            <text x="-12" y={index * 50 + '%'} dy="4" textAnchor="end">
              {tick}
            </text>
            <line
              x2="100%"
              y1={index * 50 + '%'}
              y2={index * 50 + '%'}
              stroke="var(--line)"
              strokeDasharray="5 5"
            />
          </g>
        ))}
        {ticks.map((day) => (
          <text key={day} x={((day - 0.5) * 100) / days + '%'} y="100%" dy="24" textAnchor="middle">
            {day}
          </text>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            points={points.map((p) => p.x + ',' + p.y).join(' ')}
            fill="none"
            vectorEffect="non-scaling-stroke"
            stroke="var(--blue)"
            strokeLinejoin="round"
            strokeWidth="2.5"
          />
        </svg>
        {points.map((point) => (
          <circle
            key={point.id}
            cx={point.x + '%'}
            cy={point.y + '%'}
            r="3.5"
            strokeWidth="2"
            stroke="var(--blue)"
            fill="var(--paper)"
          >
            <title>{point.label}</title>
          </circle>
        ))}
      </svg>
    </figure>
  )
}
