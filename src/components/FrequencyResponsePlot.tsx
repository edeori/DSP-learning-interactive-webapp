import type { SignalPoint } from '../types/dsp'

function formatFrequencyLabel(frequency: number) {
  if (frequency >= 1000) {
    return `${(frequency / 1000).toFixed(1)}k`
  }
  return `${Math.round(frequency)}`
}

export function FrequencyResponsePlot({
  title,
  points,
  minDb = -18,
  maxDb = 18,
}: {
  title: string
  points: SignalPoint[]
  minDb?: number
  maxDb?: number
}) {
  const width = 800
  const height = 190
  const zeroY = ((maxDb - 0) / (maxDb - minDb)) * (height - 36) + 18
  const polyline = points
    .map((point) => {
      const x = 40 + point.x * (width - 64)
      const y = 18 + ((maxDb - point.y) / (maxDb - minDb)) * (height - 36)
      return `${x},${y}`
    })
    .join(' ')

  const xTicks = [0, 0.25, 0.5, 0.75, 1]
  const yTicks = [maxDb, maxDb / 2, 0, minDb / 2, minDb]

  return (
    <div className="plot-card">
      <div className="panel__title">{title}</div>
      <svg className="plot" viewBox={`0 0 ${width} ${height}`}>
        <line x1="40" y1={zeroY} x2={width - 24} y2={zeroY} className="plot__axis" />
        <line x1="40" y1="18" x2="40" y2={height - 18} className="plot__axis" />
        {xTicks.map((tick) => {
          const x = 40 + tick * (width - 64)
          const frequency = tick * 24000
          return (
            <g key={tick}>
              <line x1={x} x2={x} y1={height - 18} y2={height - 12} className="plot__axis" />
              <text x={x} y={height - 2} className="plot__label" textAnchor="middle">
                {formatFrequencyLabel(frequency)}
              </text>
            </g>
          )
        })}
        {yTicks.map((tick) => {
          const y = 18 + ((maxDb - tick) / (maxDb - minDb)) * (height - 36)
          return (
            <g key={tick}>
              <line x1="34" x2="40" y1={y} y2={y} className="plot__axis" />
              <text x="30" y={y + 4} className="plot__label" textAnchor="end">
                {tick} dB
              </text>
            </g>
          )
        })}
        <polyline fill="none" stroke="#73f0a8" strokeWidth="2.5" points={polyline} />
      </svg>
    </div>
  )
}
