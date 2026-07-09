type SliderControlProps = {
  label: string
  min: number
  max: number
  step?: number
  value: number
  unit?: string
  onChange: (value: number) => void
}

export function SliderControl({
  label,
  min,
  max,
  step = 1,
  value,
  unit,
  onChange,
}: SliderControlProps) {
  return (
    <label className="control">
      <span className="control__top">
        <span>{label}</span>
        <strong>
          {value}
          {unit ?? ''}
        </strong>
      </span>
      <input
        className="control__slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}
