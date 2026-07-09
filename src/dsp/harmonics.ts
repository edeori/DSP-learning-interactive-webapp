import type { SignalPoint } from '../types/dsp'
import { generateSineWave } from './sine'
import { sumSignals } from './signal'

export type HarmonicMode = 'all' | 'even' | 'odd'
export type DecayMode = '1/n' | '1/n^2' | 'fixed' | 'custom'

const highlightColors: Record<number, string> = {
  1: '#73f0a8',
  3: '#f7b267',
  5: '#7cc6fe',
  7: '#ff7a90',
  9: '#d7a6ff',
}

export function harmonicAmplitude(index: number, mode: DecayMode, custom: number) {
  if (mode === '1/n') return 1 / index
  if (mode === '1/n^2') return 1 / (index * index)
  if (mode === 'fixed') return 1
  return Math.max(0.05, 1 - (index - 1) * custom)
}

export function buildHarmonics({
  baseFrequency,
  count,
  sampleRate,
  duration,
  harmonicMode,
  decayMode,
  customDecay,
}: {
  baseFrequency: number
  count: number
  sampleRate: number
  duration: number
  harmonicMode: HarmonicMode
  decayMode: DecayMode
  customDecay: number
}) {
  const partials = Array.from({ length: count }, (_, offset) => offset + 1)
    .filter((multiple) => {
      if (harmonicMode === 'even') return multiple % 2 === 0
      if (harmonicMode === 'odd') return multiple % 2 === 1
      return true
    })
    .map((multiple) => ({
      multiple,
      amplitude: harmonicAmplitude(multiple, decayMode, customDecay),
      color: highlightColors[multiple] ?? '#7b8797',
      signal: generateSineWave({
        amplitude: harmonicAmplitude(multiple, decayMode, customDecay),
        frequency: baseFrequency * multiple,
        phase: 0,
        sampleRate,
        duration,
      }),
    }))

  const combined = sumSignals(partials.map((partial) => partial.signal))
  return { partials, combined: normalizeCombined(combined) }
}

function normalizeCombined(signal: SignalPoint[]) {
  const peak = Math.max(...signal.map((point) => Math.abs(point.y)), 1)
  return signal.map((point) => ({ ...point, y: point.y / peak }))
}
