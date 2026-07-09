type ToggleControlProps<T extends string> = {
  label: string
  value: T
  options: T[]
  onChange: (value: T) => void
}

export function ToggleControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: ToggleControlProps<T>) {
  return (
    <div className="control">
      <span className="control__top">
        <span>{label}</span>
      </span>
      <div className="segmented">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={option === value ? 'segmented__button is-active' : 'segmented__button'}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}
