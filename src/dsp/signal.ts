import type { SignalPoint, SpectrumBar } from '../types/dsp'

export const TAU = Math.PI * 2

export function linspace(count: number, start = 0, end = 1) {
  if (count <= 1) {
    return [start]
  }

  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1)
    return start + (end - start) * t
  })
}

export function normalize(points: SignalPoint[]) {
  const peak = Math.max(...points.map((point) => Math.abs(point.y)), 1e-6)
  return points.map((point) => ({ ...point, y: point.y / peak }))
}

export function sumSignals(signals: SignalPoint[][]) {
  if (signals.length === 0) {
    return []
  }

  return signals[0].map((point, index) => ({
    x: point.x,
    y: signals.reduce((sum, signal) => sum + (signal[index]?.y ?? 0), 0),
  }))
}

export function makeSpectrumBars(
  partials: Array<{ multiple: number; baseFrequency: number; amplitude: number; color?: string }>,
): SpectrumBar[] {
  return partials.map((partial) => ({
    frequency: partial.baseFrequency * partial.multiple,
    amplitude: partial.amplitude,
    label: `${partial.multiple}x`,
    color: partial.color,
  }))
}

export function toSignalPoints(samples: number[]) {
  const lastIndex = Math.max(samples.length - 1, 1)
  return samples.map((sample, index) => ({
    x: index / lastIndex,
    y: sample,
  }))
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
