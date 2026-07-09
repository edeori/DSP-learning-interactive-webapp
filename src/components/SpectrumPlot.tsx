import type { SpectrumBar, SpectrumMarker } from '../types/dsp'

function formatFrequencyLabel(frequency: number) {
  if (frequency >= 1000) {
    return `${(frequency / 1000).toFixed(1)}k`
  }
  return `${Math.round(frequency)}`
}

export function SpectrumPlot({
  title,
  bars,
  markers = [],
  mode = 'bars',
}: {
  title: string
  bars: SpectrumBar[]
  markers?: SpectrumMarker[]
  mode?: 'bars' | 'line'
}) {
  const width = 800
  const height = 190
  const maxFrequency = Math.max(...bars.map((bar) => bar.frequency), 1)
  const maxAmplitude = Math.max(...bars.map((bar) => bar.amplitude), 1)
  const xTicks = Array.from({ length: 6 }, (_, index) => {
    const ratio = index / 5
    const frequency = ratio * maxFrequency
    const x = 40 + ratio * (width - 64)
    return { x, frequency }
  })
  const linePoints = bars
    .map((bar) => {
      const x = 40 + (bar.frequency / maxFrequency) * (width - 64)
      const y = height - 24 - (bar.amplitude / maxAmplitude) * (height - 56)
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div className="plot-card">
      <div className="panel__title">{title}</div>
      <svg className="plot" viewBox={`0 0 ${width} ${height}`}>
        <line x1="0" y1={height - 24} x2={width} y2={height - 24} className="plot__axis" />
        <line x1="24" y1="16" x2="24" y2={height - 24} className="plot__axis" />
        {xTicks.map((tick) => (
          <g key={tick.frequency}>
            <line
              x1={tick.x}
              x2={tick.x}
              y1={height - 24}
              y2={height - 18}
              className="plot__axis"
            />
            <text x={tick.x} y={height - 6} className="plot__label" textAnchor="middle">
              {formatFrequencyLabel(tick.frequency)}
            </text>
          </g>
        ))}
        <text x={width - 8} y={height - 6} className="plot__label" textAnchor="end">
          Hz
        </text>
        {markers.map((marker) => {
          const x = 40 + (marker.frequency / maxFrequency) * (width - 64)
          return (
            <g key={`${marker.label}-${marker.frequency}`}>
              <line
                x1={x}
                x2={x}
                y1="16"
                y2={height - 24}
                stroke={marker.color ?? '#ff7a90'}
                strokeDasharray="6 6"
                strokeWidth="2"
              />
              <text x={x} y="14" className="plot__label" textAnchor="middle">
                {marker.label} ({formatFrequencyLabel(marker.frequency)} Hz)
              </text>
            </g>
          )
        })}
        {mode === 'line' ? (
          <>
            <polyline
              fill="none"
              stroke="#79f2c0"
              strokeWidth="2"
              points={linePoints}
            />
            {bars.map((bar) => {
              const x = 40 + (bar.frequency / maxFrequency) * (width - 64)
              const barHeight = (bar.amplitude / maxAmplitude) * (height - 56)
              return (
                <line
                  key={`${bar.frequency}-${bar.label}`}
                  x1={x}
                  x2={x}
                  y1={height - 24}
                  y2={height - 24 - barHeight}
                  stroke={bar.color ?? '#79f2c0'}
                  strokeWidth="1.5"
                  strokeOpacity={0.45}
                />
              )
            })}
          </>
        ) : bars.map((bar) => {
          const x = 40 + (bar.frequency / maxFrequency) * (width - 64)
          const barHeight = (bar.amplitude / maxAmplitude) * (height - 56)
          return (
            <g key={`${bar.frequency}-${bar.label}`}>
              <line
                x1={x}
                x2={x}
                y1={height - 24}
                y2={height - 24 - barHeight}
                stroke={bar.color ?? '#79f2c0'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeOpacity={bar.ghost ? 0.38 : 1}
              />
              <text x={x} y={height - 6} className="plot__label" textAnchor="middle">
                {bar.label ?? `${Math.round(bar.frequency)} Hz`}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
