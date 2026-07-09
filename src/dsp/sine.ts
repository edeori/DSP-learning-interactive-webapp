import type { SignalPoint } from '../types/dsp'
import { TAU, linspace } from './signal'

export function generateSineWave({
  amplitude,
  frequency,
  phase,
  sampleRate: _sampleRate,
  duration,
  sampleCount = 512,
}: {
  amplitude: number
  frequency: number
  phase: number
  sampleRate: number
  duration: number
  sampleCount?: number
}): SignalPoint[] {
  return linspace(sampleCount, 0, duration).map((time) => ({
    x: time,
    y: amplitude * Math.sin(TAU * frequency * time + phase),
  }))
}

export function sampleContinuousWave({
  amplitude,
  frequency,
  phase,
  sampleRate,
  duration,
}: {
  amplitude: number
  frequency: number
  phase: number
  sampleRate: number
  duration: number
}) {
  const sampleCount = Math.max(2, Math.floor(sampleRate * duration))

  return Array.from({ length: sampleCount }, (_, index) => {
    const time = index / sampleRate
    return {
      x: time,
      y: amplitude * Math.sin(TAU * frequency * time + phase),
    }
  })
}

export function radiansToDegrees(radians: number) {
  return (radians * 180) / Math.PI
}
