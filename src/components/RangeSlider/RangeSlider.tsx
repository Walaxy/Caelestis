import type { CSSProperties } from 'react'
import './RangeSlider.css'

type Props = {
  className?: string
  disabled?: boolean
  label: string
  max: number
  min?: number
  onChange: (value: number) => void
  step?: number
  value: number
}

export function RangeSlider({
  className,
  disabled = false,
  label,
  max,
  min = 0,
  onChange,
  step = 0.01,
  value,
}: Props) {
  const safeMax = max <= min ? min + 1 : max
  const boundedValue = Math.min(safeMax, Math.max(min, value))
  const progress = ((boundedValue - min) / (safeMax - min)) * 100

  const style = {
    '--range-progress': `${progress}%`,
  } as CSSProperties

  return (
    <label className={['range-slider', className].filter(Boolean).join(' ')}>
      <span className="sr-only">{label}</span>
      <input
        aria-label={label}
        className="range-slider__input"
        disabled={disabled}
        max={safeMax}
        min={min}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        step={step}
        style={style}
        type="range"
        value={boundedValue}
      />
    </label>
  )
}
