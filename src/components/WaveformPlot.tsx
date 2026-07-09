import type { SignalPoint } from '../types/dsp'

type WaveformPlotProps = {
  title: string
  points: SignalPoint[]
  samples?: SignalPoint[]
  overlay?: SignalPoint[]
  height?: number
}

function toPolyline(points: SignalPoint[], width: number, height: number) {
  return points
    .map((point) => {
      const x = point.x * width
      const y = height / 2 - point.y * (height * 0.38)
      return `${x},${y}`
    })
    .join(' ')
}

export function WaveformPlot({
  title,
  points,
  samples,
  overlay,
  height = 190,
}: WaveformPlotProps) {
  const width = 800
  return (
    <div className="plot-card">
      <div className="panel__title">{title}</div>
      <svg className="plot" viewBox={`0 0 ${width} ${height}`}>
        <line x1="0" y1={height / 2} x2={width} y2={height / 2} className="plot__axis" />
        <line x1="0" y1="18" x2="0" y2={height - 18} className="plot__axis" />
        {overlay ? (
          <polyline
            fill="none"
            stroke="#ff9f68"
            strokeWidth="2.5"
            points={toPolyline(overlay, width, height)}
          />
        ) : null}
        <polyline
          fill="none"
          stroke="#79f2c0"
          strokeWidth="3"
          points={toPolyline(points, width, height)}
        />
        {samples?.map((sample) => (
          <g key={`${sample.x}-${sample.y}`}>
            <line
              x1={sample.x * width}
              x2={sample.x * width}
              y1={height / 2}
              y2={height / 2 - sample.y * (height * 0.38)}
              className="plot__stem"
            />
            <circle
              cx={sample.x * width}
              cy={height / 2 - sample.y * (height * 0.38)}
              r="4"
              fill="#7cc6fe"
            />
          </g>
        ))}
      </svg>
    </div>
  )
}
