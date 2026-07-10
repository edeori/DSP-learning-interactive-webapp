import type { ReactNode } from 'react'

export type SignalPoint = {
  x: number
  y: number
}

export type SpectrumBar = {
  frequency: number
  amplitude: number
  label?: string
  color?: string
  ghost?: boolean
}

export type SpectrumMarker = {
  frequency: number
  label: string
  color?: string
}

export type LearningMode = 'beginner' | 'math'

export type LessonRenderProps = {
  showFormula: boolean
  mode: LearningMode
  onSelectLesson: (id: string) => void
}

export type LessonBlockType =
  | 'concept-text'
  | 'digital-audio-basics'
  | 'sine-wave'
  | 'harmonics'
  | 'square-fourier'
  | 'time-vs-frequency'
  | 'distortion-families'
  | 'distortion'
  | 'tube-saturation-advanced'
  | 'tape-character-advanced'
  | 'diode-clipping-advanced'
  | 'dc-blocker-advanced'
  | 'hysteresis-advanced'
  | 'console-saturation-advanced'
  | 'guitar-amp-advanced'
  | 'amp-classes-advanced'
  | 'overdrive-pedal-advanced'
  | 'fuzz-advanced'
  | 'ir-cabinet-advanced'
  | 'eq-advanced'
  | 'compressor-advanced'
  | 'limiter-advanced'
  | 'clipper-advanced'
  | 'filter-advanced'
  | 'envelope-follower-advanced'
  | 'tape-saturator-advanced'
  | 'di-box-advanced'
  | 'drum-phase-advanced'
  | 'aliasing'
  | 'phase'
  | 'delay'
  | 'comb'

export type LessonBlockDefinition = {
  type: LessonBlockType
  title?: string
  payload?: Record<string, unknown>
}

export type QuizQuestion = {
  prompt: string
  answer: string
}

export type LessonDefinition = {
  id: string
  title: string
  shortTitle: string
  status: 'ready' | 'placeholder'
  section?: string
  summary: string
  takeaway: string
  formula?: string
  beginnerText: string[]
  mathText: string[]
  quiz: QuizQuestion[]
  blocks: LessonBlockDefinition[]
  sources?: Array<{ label: string; url: string }>
}

export type LessonBlockRenderer = (props: LessonRenderProps & { block: LessonBlockDefinition }) => ReactNode
