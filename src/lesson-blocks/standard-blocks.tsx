import { useMemo, useState } from 'react'
import { SliderControl } from '../components/SliderControl'
import { SpectrumPlot } from '../components/SpectrumPlot'
import { ToggleControl } from '../components/ToggleControl'
import { WaveformPlot } from '../components/WaveformPlot'
import { FrequencyResponsePlot } from '../components/FrequencyResponsePlot'
import { RichParagraph } from '../components/RichText'
import { mirrorFrequency } from '../dsp/aliasing'
import { samplesToMilliseconds } from '../dsp/delay'
import { spectrumFromSignal, spectrumToBars } from '../dsp/fft'
import { buildHarmonics, type DecayMode, type HarmonicMode } from '../dsp/harmonics'
import { phaseCancellationGain } from '../dsp/phase'
import { generateSineWave, radiansToDegrees, sampleContinuousWave } from '../dsp/sine'
import { normalize, sumSignals, toSignalPoints } from '../dsp/signal'
import { arctanShaper, cubicSoftClipShaper, hardClipShaper, tanhShaper } from '../dsp/waveshapers'
import type { LessonBlockDefinition } from '../types/dsp'

const LESSON_SAMPLE_RATE = 48_000
const FFT_SIZE = 1024

function generateBaseSamples(sampleRate: number, duration: number, builder: (time: number, index: number) => number) {
  const length = Math.max(32, Math.floor(sampleRate * duration))
  return Array.from({ length }, (_, index) => builder(index / sampleRate, index))
}

function toPlot(points: Array<{ x: number; y: number }>, duration?: number) {
  const lastX = duration ?? points[points.length - 1]?.x ?? 1
  return points.map((point) => ({ x: point.x / Math.max(lastX, 1e-6), y: point.y }))
}

function samplesToSpectrumBars(samples: number[], sampleRate: number, count = 64, color?: string, minAmplitude = 0.01) {
  return spectrumToBars(
    spectrumFromSignal(samples.slice(0, FFT_SIZE), sampleRate, {
      window: 'hann',
      minAmplitude,
    }),
    count,
    color,
  )
}

function simpleOnePoleLowpass(input: number[], amount: number) {
  let state = 0
  return input.map((sample) => {
    state += amount * (sample - state)
    return state
  })
}

function simpleOnePoleHighpass(input: number[], amount: number) {
  let low = 0
  return input.map((sample) => {
    low += amount * (sample - low)
    return sample - low
  })
}

function averageSignalLevel(input: number[]) {
  return input.reduce((sum, sample) => sum + sample, 0) / Math.max(1, input.length)
}

function convolve(signal: number[], ir: number[]) {
  return signal.map((_, index) => {
    let sum = 0
    for (let tap = 0; tap < ir.length; tap += 1) {
      sum += (signal[index - tap] ?? 0) * ir[tap]
    }
    return sum
  })
}

function magnitudeResponseFromIR(ir: number[]) {
  const padded = Array.from({ length: FFT_SIZE }, (_, index) => ir[index] ?? 0)
  return samplesToSpectrumBars(padded, LESSON_SAMPLE_RATE, 96, '#7cc6fe', 0.0001)
}

function peakingEQ(signal: number[], sampleRate: number, frequency: number, q: number, gainDb: number) {
  const a = Math.pow(10, gainDb / 40)
  const w0 = (2 * Math.PI * frequency) / sampleRate
  const alpha = Math.sin(w0) / (2 * q)
  const cosW0 = Math.cos(w0)

  const b0 = 1 + alpha * a
  const b1 = -2 * cosW0
  const b2 = 1 - alpha * a
  const a0 = 1 + alpha / a
  const a1 = -2 * cosW0
  const a2 = 1 - alpha / a

  let x1 = 0
  let x2 = 0
  let y1 = 0
  let y2 = 0

  return signal.map((x0) => {
    const y0 = (b0 / a0) * x0 + (b1 / a0) * x1 + (b2 / a0) * x2 - (a1 / a0) * y1 - (a2 / a0) * y2
    x2 = x1
    x1 = x0
    y2 = y1
    y1 = y0
    return y0
  })
}

function eqResponsePoints(sampleRate: number, frequency: number, q: number, gainDb: number) {
  const impulse = Array.from({ length: FFT_SIZE }, (_, index) => (index === 0 ? 1 : 0))
  const processed = peakingEQ(impulse, sampleRate, frequency, q, gainDb)
  const response = spectrumFromSignal(processed, sampleRate, { window: 'none', minAmplitude: 0.000001, normalize: false })
  const reference = spectrumFromSignal(impulse, sampleRate, { window: 'none', minAmplitude: 0.000001, normalize: false })
  return response.slice(0, 96).map((bin, index) => {
    const ref = reference[index]?.amplitude ?? 1e-6
    const db = 20 * Math.log10((bin.amplitude + 1e-6) / (ref + 1e-6))
    return { x: index / 95, y: Math.max(-18, Math.min(18, db)) }
  })
}

function compressorTransferPoints({
  thresholdDb,
  ratio,
  knee = 0,
}: {
  thresholdDb: number
  ratio: number
  knee?: number
}) {
  return Array.from({ length: 256 }, (_, index) => {
    const inputDb = -48 + (index / 255) * 54
    let outputDb = inputDb
    if (inputDb > thresholdDb) {
      outputDb = thresholdDb + (inputDb - thresholdDb) / ratio
    } else if (knee > 0 && inputDb > thresholdDb - knee) {
      const t = (inputDb - (thresholdDb - knee)) / knee
      const compressed = thresholdDb + (inputDb - thresholdDb) / ratio
      outputDb = inputDb * (1 - t) + compressed * t
    }
    const normalizedY = (outputDb + 48) / 54
    return {
      x: index / 255,
      y: normalizedY * 2 - 1,
    }
  })
}

function biquadLowpass(signal: number[], sampleRate: number, frequency: number, q: number) {
  const w0 = (2 * Math.PI * frequency) / sampleRate
  const alpha = Math.sin(w0) / (2 * q)
  const cosW0 = Math.cos(w0)
  const b0 = (1 - cosW0) / 2
  const b1 = 1 - cosW0
  const b2 = (1 - cosW0) / 2
  const a0 = 1 + alpha
  const a1 = -2 * cosW0
  const a2 = 1 - alpha
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  return signal.map((x0) => {
    const y0 = (b0 / a0) * x0 + (b1 / a0) * x1 + (b2 / a0) * x2 - (a1 / a0) * y1 - (a2 / a0) * y2
    x2 = x1; x1 = x0; y2 = y1; y1 = y0
    return y0
  })
}

function filterResponseBars(sampleRate: number, frequency: number, q: number) {
  const impulse = Array.from({ length: FFT_SIZE }, (_, index) => (index === 0 ? 1 : 0))
  const processed = biquadLowpass(impulse, sampleRate, frequency, q)
  return spectrumToBars(
    spectrumFromSignal(processed, sampleRate, { window: 'none', minAmplitude: 0.00001, normalize: true }),
    96,
    '#ff9f68',
  )
}

function transferCurvePoints(processor: (x: number) => number) {
  return Array.from({ length: 256 }, (_, index) => {
    const x = -1 + (index / 255) * 2
    return {
      x: index / 255,
      y: processor(x),
    }
  })
}

export function LessonConceptTextBlock({
  block,
  onSelectLesson,
}: {
  block: LessonBlockDefinition
  onSelectLesson: (id: string) => void
}) {
  const payload = (block.payload ?? {}) as {
    title?: string
    paragraphs?: string[]
    bullets?: string[]
  }

  return (
    <div className="panel">
      <div className="panel__title">{payload.title ?? block.title ?? 'Fogalom'}</div>
      {(payload.paragraphs ?? []).map((paragraph) => (
        <RichParagraph key={paragraph} text={paragraph} onSelectLesson={onSelectLesson} />
      ))}
      {(payload.bullets ?? []).length > 0 ? (
        <div className="stat-row">
          {(payload.bullets ?? []).map((bullet) => (
            <div key={bullet} className="stat-card">{bullet}</div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function LessonBasicsBlock() {
  const [sampleRate, setSampleRate] = useState(32)
  const duration = 1
  const analog = generateSineWave({ amplitude: 1, frequency: 2, phase: 0, sampleRate: 512, duration })
  const samples = sampleContinuousWave({ amplitude: 1, frequency: 2, phase: 0, sampleRate, duration })
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Sample rate" min={8} max={96} step={8} value={sampleRate} unit=" Hz" onChange={setSampleRate} />
        <button type="button" className="reset-button" onClick={() => setSampleRate(32)}>Reset</button>
      </div>
      <WaveformPlot title="Analóg görbe és mintavételi pontok" points={toPlot(analog, duration)} samples={toPlot(samples, duration)} />
      <div className="stat-row">
        <div className="stat-card">Minél nagyobb a sample rate, annál sűrűbb a pontsor.</div>
        <div className="stat-card">JUCE-ben ezt tipikusan `AudioBuffer&lt;float&gt;` tárolja.</div>
      </div>
    </div>
  )
}

export function LessonSineBlock() {
  const [amplitude, setAmplitude] = useState(1)
  const [frequency, setFrequency] = useState(220)
  const [phase, setPhase] = useState(0)
  const [sampleRate, setSampleRate] = useState(48_000)
  const duration = 0.02
  const wave = generateSineWave({ amplitude, frequency, phase, sampleRate, duration })
  const periodMs = (1 / frequency) * 1000
  const wavelengthSamples = sampleRate / frequency
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Amplitúdó" min={0.2} max={1.5} step={0.1} value={amplitude} onChange={setAmplitude} />
        <SliderControl label="Frekvencia" min={40} max={2000} step={10} value={frequency} unit=" Hz" onChange={setFrequency} />
        <SliderControl label="Fázis" min={0} max={6.28} step={0.1} value={phase} unit=" rad" onChange={setPhase} />
        <SliderControl label="Sample rate" min={8000} max={96000} step={1000} value={sampleRate} unit=" Hz" onChange={setSampleRate} />
        <button type="button" className="reset-button" onClick={() => { setAmplitude(1); setFrequency(220); setPhase(0); setSampleRate(48_000) }}>Reset</button>
      </div>
      <WaveformPlot title="Szinuszhullám időtartományban" points={toPlot(wave, duration)} />
      <div className="stats-grid">
        <div className="stat-card">Periódusidő: {periodMs.toFixed(2)} ms</div>
        <div className="stat-card">Hullámhossz sample-ben: {wavelengthSamples.toFixed(1)}</div>
        <div className="stat-card">Frekvencia: {frequency} Hz</div>
        <div className="stat-card">Fázis: {radiansToDegrees(phase).toFixed(1)}° / {phase.toFixed(2)} rad</div>
      </div>
    </div>
  )
}

export function LessonHarmonicsBlock() {
  const [count, setCount] = useState(5)
  const [harmonicMode, setHarmonicMode] = useState<HarmonicMode>('all')
  const [decayMode, setDecayMode] = useState<DecayMode>('1/n')
  const [customDecay, setCustomDecay] = useState(0.12)
  const result = useMemo(() => buildHarmonics({
    baseFrequency: 440,
    count,
    sampleRate: LESSON_SAMPLE_RATE,
    duration: 0.01,
    harmonicMode,
    decayMode,
    customDecay,
  }), [count, harmonicMode, decayMode, customDecay])
  const spectrumBars = useMemo(
    () =>
      samplesToSpectrumBars(
        result.combined.map((point) => point.y),
        LESSON_SAMPLE_RATE,
        72,
        '#79f2c0',
        0.01,
      ),
    [result.combined],
  )
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Harmonikusok száma" min={1} max={12} value={count} onChange={setCount} />
        <ToggleControl label="Készlet" value={harmonicMode} options={['all', 'even', 'odd']} onChange={setHarmonicMode} />
        <ToggleControl label="Lecsengés" value={decayMode} options={['1/n', '1/n^2', 'fixed', 'custom']} onChange={setDecayMode} />
        <SliderControl label="Custom decay" min={0.02} max={0.3} step={0.01} value={customDecay} onChange={setCustomDecay} />
        <button type="button" className="reset-button" onClick={() => { setCount(5); setHarmonicMode('all'); setDecayMode('1/n'); setCustomDecay(0.12) }}>Reset</button>
      </div>
      <div className="split-grid">
        <div className="mini-stack">
          {result.partials.slice(0, 4).map((partial) => (
            <WaveformPlot key={partial.multiple} title={`${partial.multiple}. harmonikus`} points={toPlot(normalize(partial.signal), 0.01)} height={130} />
          ))}
        </div>
        <WaveformPlot title="Összeadott jel" points={toPlot(result.combined, 0.01)} />
      </div>
      <SpectrumPlot title="Valódi FFT frekvenciatartomány" bars={spectrumBars} mode="line" />
    </div>
  )
}

export function LessonFourierBlock() {
  const [terms, setTerms] = useState(5)
  const duration = 1
  const base = generateSineWave({ amplitude: 1, frequency: 1, phase: 0, sampleRate: 512, duration })
  const approximation = base.map((point) => {
    let y = 0
    for (let n = 1; n <= terms; n += 1) {
      const harmonic = 2 * n - 1
      y += Math.sin(2 * Math.PI * harmonic * point.x) / harmonic
    }
    return { x: point.x, y: (4 / Math.PI) * y }
  })
  const ideal = base.map((point) => ({ x: point.x, y: point.y >= 0 ? 1 : -1 }))
  const bars = samplesToSpectrumBars(approximation.map((point) => point.y), 512, 48, '#f7b267', 0.02)
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Páratlan harmonikusok" min={1} max={15} value={terms} onChange={setTerms} />
        <button type="button" className="reset-button" onClick={() => setTerms(5)}>Reset</button>
      </div>
      <WaveformPlot title="Ideális négyszög vs Fourier-közelítés" points={toPlot(ideal, duration)} overlay={toPlot(approximation, duration)} samples={toPlot(base.map((p) => ({ ...p, y: p.y * 0.35 })), duration)} />
      <SpectrumPlot title="FFT spektrum" bars={bars} mode="line" />
    </div>
  )
}

export function LessonDomainsBlock() {
  const [signalType, setSignalType] = useState<'sine' | 'sum' | 'square' | 'saw' | 'distorted'>('sum')
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const wave = useMemo(() => {
    const base = generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time) => Math.sin(2 * Math.PI * 440 * time))
    if (signalType === 'sine') return base
    if (signalType === 'sum') {
      const second = generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time) => 0.55 * Math.sin(2 * Math.PI * 880 * time))
      return base.map((sample, index) => sample + second[index])
    }
    if (signalType === 'square') return base.map((sample) => (sample >= 0 ? 1 : -1))
    if (signalType === 'saw') return generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time) => 2 * ((440 * time) % 1) - 1)
    return base.map((sample) => Math.tanh(sample * 2.6))
  }, [signalType, duration])
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Jel" value={signalType} options={['sine', 'sum', 'square', 'saw', 'distorted']} onChange={setSignalType} />
        <button type="button" className="reset-button" onClick={() => setSignalType('sum')}>Reset</button>
      </div>
      <WaveformPlot title="Időtartomány" points={toSignalPoints(normalize(toSignalPoints(wave)).map((point) => point.y))} />
      <SpectrumPlot title="Valódi FFT spektrum" bars={samplesToSpectrumBars(wave, LESSON_SAMPLE_RATE, 96)} mode="line" />
    </div>
  )
}

export function LessonDistortionFamiliesBlock() {
  const [family, setFamily] = useState<'tube' | 'transistor' | 'tape' | 'console'>('tube')
  const [drive, setDrive] = useState(2.4)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time) => 0.72 * Math.sin(2 * Math.PI * 220 * time)),
    [duration],
  )
  const processor = useMemo(() => {
    if (family === 'transistor') return (x: number) => hardClipShaper(x, drive * 0.8)
    if (family === 'tape') return (x: number) => Math.tanh(x * drive * 0.7) * 0.9 + 0.08 * x
    if (family === 'console') return (x: number) => cubicSoftClipShaper(x, drive * 0.9) + 0.05 * x
    return (x: number) => arctanShaper(x, drive * 0.95)
  }, [family, drive])
  const output = useMemo(() => input.map((sample) => processor(sample)), [input, processor])
  const descriptions: Record<typeof family, string> = {
    tube: 'A csöves jelleg általában lágyabban hajlik meg, fokozatosan sűríti a csúcsokat, ezért sokszor zeneibbnek halljuk.',
    transistor: 'A tranzisztoros vagy diódás clipping gyakran gyorsabban, keményebben fordul rá a plafonra, ezért agresszívebb magas harmonikusokat gyárt.',
    tape: 'A tape szaturáció nem csak clipping: van benne enyhe kompresszió, rounding és sokszor frekvenciafüggő lekerekítés is.',
    console: 'A console vagy transformer jelleg gyakran finom, aszimmetriára hajló, enyhén vaskosító szaturációként jelenik meg.',
  }
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Karakter" value={family} options={['tube', 'transistor', 'tape', 'console']} onChange={setFamily} />
        <SliderControl label="Drive" min={1} max={6} step={0.1} value={drive} onChange={setDrive} />
        <button type="button" className="reset-button" onClick={() => { setFamily('tube'); setDrive(2.4) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Transfer görbe" points={transferCurvePoints(processor)} />
        <WaveformPlot title="Bemenet vs kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Karakterhez tartozó FFT spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#ff9f68', 0.005)} mode="line" />
      <div className="stat-row">
        <div className="stat-card">{descriptions[family]}</div>
      </div>
    </div>
  )
}

function nonlinearDemoInput() {
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  return generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => {
    const fundamental = 0.56 * Math.sin(2 * Math.PI * 220 * time)
    const low = 0.18 * Math.sin(2 * Math.PI * 110 * time)
    const upper = 0.12 * Math.sin(2 * Math.PI * 1760 * time)
    const transient = index < 48 ? 0.18 * Math.sin(2 * Math.PI * 3200 * time) * (1 - index / 48) : 0
    return fundamental + low + upper + transient
  })
}

export function LessonTubeSaturationAdvancedBlock() {
  const [drive, setDrive] = useState(2.8)
  const [bias, setBias] = useState(0.12)
  const [symmetry, setSymmetry] = useState(0.3)
  const [feedback, setFeedback] = useState(0.18)
  const input = useMemo(() => nonlinearDemoInput(), [])
  const [output, transfer, extremeOutput] = useMemo(() => {
    let previous = 0
    const out = input.map((sample) => {
      const biased = sample + bias + previous * feedback
      const positive = Math.tanh((biased + symmetry * 0.18) * drive)
      const negative = Math.tanh((biased - symmetry * 0.18) * drive * (1 - symmetry * 0.22))
      const shaped = biased >= 0 ? positive : negative
      previous = shaped
      return shaped - bias * 0.42
    })
    const curve = transferCurvePoints((x) => {
      const biased = x + bias + x * feedback * 0.35
      const positive = Math.tanh((biased + symmetry * 0.18) * drive)
      const negative = Math.tanh((biased - symmetry * 0.18) * drive * (1 - symmetry * 0.22))
      return (biased >= 0 ? positive : negative) - bias * 0.42
    })
    let extremePrevious = 0
    const extremeDrive = drive * 2.1
    const extremeBias = bias + symmetry * 0.12
    const extreme = input.map((sample) => {
      const biased = sample + extremeBias + extremePrevious * Math.max(0, feedback - 0.08)
      const gated = Math.abs(biased) < 0.028 ? 0 : biased
      const positive = Math.tanh((gated + symmetry * 0.3) * extremeDrive)
      const negative = Math.tanh((gated - symmetry * 0.24) * extremeDrive * (1 - symmetry * 0.32))
      const shaped = gated >= 0 ? positive : negative
      extremePrevious = shaped
      return shaped - extremeBias * 0.5
    })
    return [out, curve, extreme] as const
  }, [bias, drive, feedback, input, symmetry])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Drive" min={1} max={6} step={0.1} value={drive} onChange={setDrive} />
        <SliderControl label="Bias" min={0} max={0.35} step={0.01} value={bias} onChange={setBias} />
        <SliderControl label="Symmetry" min={0} max={0.8} step={0.01} value={symmetry} onChange={setSymmetry} />
        <SliderControl label="Feedback" min={0} max={0.4} step={0.01} value={feedback} onChange={setFeedback} />
        <button type="button" className="reset-button" onClick={() => { setDrive(2.8); setBias(0.12); setSymmetry(0.3); setFeedback(0.18) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Tube transfer görbe" points={transfer} />
        <WaveformPlot title="Bemenet vs tube kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <div className="split-grid">
        <SpectrumPlot title="Tube spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#ff9f68', 0.003)} mode="line" />
        <SpectrumPlot title="Szélsőséges drive: fuzzosodó spektrum" bars={samplesToSpectrumBars(extremeOutput, LESSON_SAMPLE_RATE, 96, '#ff7a90', 0.003)} mode="line" />
      </div>
      <div className="stats-grid">
        <div className="stat-card">A `bias` eltolja a munkapontot, ezért a pozitív és negatív félhullám másképp telítődik. Hallásra ettől a hang kevésbé steril, kicsit gazdagabb és “élőbb” lehet.</div>
        <div className="stat-card">A `symmetry` azt modellezi, hogy a két félhullám meredeksége és plafonja nem teljesen azonos, ettől páros harmonikusok jönnek elő. Ez sokszor melegebbnek, vastagabbnak és kevésbé hidegen digitálisnak hat.</div>
        <div className="stat-card">A `feedback` egyszerűsített visszacsatolási intuíció: kisimíthatja a torzítást és kompresszívebb érzetet adhat. Emiatt a hang kevésbé recseg szét, inkább összefogottabbnak és simábbnak hallatszik.</div>
        <div className="stat-card">Ha a drive már túl nagy, a csőmodell elkezdhet fuzzosodni: a görbe túl sok időt tölt közel a plafonhoz, a dinamika összelapul, és rengeteg magasabb rendű harmonikus jelenik meg. Ilyenkor a hang kevésbé “amp-szerű”, inkább recsegő, szőrösebb és szétesőbb lesz.</div>
      </div>
    </div>
  )
}

export function LessonTapeCharacterAdvancedBlock() {
  const [drive, setDrive] = useState(3)
  const [bias, setBias] = useState(0.16)
  const [preEmphasis, setPreEmphasis] = useState(0.24)
  const [compression, setCompression] = useState(0.28)
  const [hfLoss, setHfLoss] = useState(0.34)
  const [headBump, setHeadBump] = useState(0.22)
  const input = useMemo(() => nonlinearDemoInput(), [])
  const output = useMemo(() => {
    let hfState = 0
    let env = 0
    return input.map((sample, index) => {
      const emphasized = sample + preEmphasis * (sample - (input[index - 1] ?? 0))
      env = Math.max(Math.abs(emphasized), env * 0.992)
      const dynamicDrive = drive * (1 - compression * 0.34 * env)
      const lowShelf = headBump * Math.sin((2 * Math.PI * 85 * index) / LESSON_SAMPLE_RATE)
      const saturated = Math.tanh((emphasized + bias + lowShelf) * dynamicDrive)
      hfState += (0.18 + hfLoss * 0.5) * (saturated - hfState)
      return saturated - hfLoss * (saturated - hfState) - bias * 0.42
    })
  }, [bias, compression, drive, headBump, hfLoss, input, preEmphasis])
  const transfer = useMemo(
    () =>
      transferCurvePoints((x) => {
        const emphasized = x + preEmphasis * x * 0.7
        const dynamicDrive = drive * (1 - compression * 0.16)
        return Math.tanh((emphasized + bias + headBump * 0.15) * dynamicDrive) - bias * 0.42
      }),
    [bias, compression, drive, headBump, preEmphasis],
  )

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Drive" min={1} max={8} step={0.1} value={drive} onChange={setDrive} />
        <SliderControl label="Bias" min={0} max={0.35} step={0.01} value={bias} onChange={setBias} />
        <SliderControl label="Pre-emphasis" min={0} max={0.5} step={0.01} value={preEmphasis} onChange={setPreEmphasis} />
        <SliderControl label="Compression" min={0} max={0.6} step={0.01} value={compression} onChange={setCompression} />
        <SliderControl label="HF loss" min={0} max={0.8} step={0.01} value={hfLoss} onChange={setHfLoss} />
        <SliderControl label="Head bump" min={0} max={0.5} step={0.01} value={headBump} onChange={setHeadBump} />
        <button type="button" className="reset-button" onClick={() => { setDrive(3); setBias(0.16); setPreEmphasis(0.24); setCompression(0.28); setHfLoss(0.34); setHeadBump(0.22) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Tape karaktergörbe" points={transfer} />
        <WaveformPlot title="Bemenet vs tape kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Tape spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#f7b267', 0.003)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">A `pre-emphasis` azt modellezi, hogy a nemlinearitás előtt bizonyos tartományokat jobban meghajtasz, majd később visszaszelídítesz. Ettől a tape egyszerre tud részletesnek és mégis kontrolláltnak hatni.</div>
        <div className="stat-card">A `compression` nem külön kompresszor, hanem programfüggő telítődés: nagyobb csúcsnál kicsit visszább esik a pillanatnyi drive. Hallásra ez sűrűbb, “összeragasztottabb” tranziensérzetet ad.</div>
        <div className="stat-card">A `HF loss` és a `head bump` együtt adják a tipikus tape érzet két szélét: felül simít, alul kicsit domborít. Ettől a hang kevésbé szúrós, közben mégis testesebb lesz.</div>
      </div>
    </div>
  )
}

export function LessonDiodeClippingAdvancedBlock() {
  const [drive, setDrive] = useState(3.2)
  const [threshold, setThreshold] = useState(0.32)
  const [softness, setSoftness] = useState(0.16)
  const [blend, setBlend] = useState(0.22)
  const [dcBlock, setDcBlock] = useState(0.18)
  const input = useMemo(() => nonlinearDemoInput(), [])
  const [output, transfer] = useMemo(() => {
    let hpState = 0
    let last = 0
    const diode = (x: number) => {
      const pushed = x * drive
      const amount = Math.max(0, Math.abs(pushed) - threshold)
      const clipped = Math.sign(pushed) * (threshold + softness * Math.tanh(amount / Math.max(softness, 0.01)))
      return Math.abs(pushed) <= threshold ? pushed : clipped
    }
    const out = input.map((sample) => {
      const wet = diode(sample)
      const mixed = wet * (1 - blend) + sample * blend
      hpState += dcBlock * (mixed - hpState)
      last = mixed - hpState + last * (1 - dcBlock * 0.08)
      return last
    })
    return [out, transferCurvePoints((x) => diode(x) * (1 - blend) + x * blend)] as const
  }, [blend, dcBlock, drive, input, softness, threshold])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Drive" min={1} max={7} step={0.1} value={drive} onChange={setDrive} />
        <SliderControl label="Threshold" min={0.1} max={0.8} step={0.01} value={threshold} onChange={setThreshold} />
        <SliderControl label="Softness" min={0.02} max={0.4} step={0.01} value={softness} onChange={setSoftness} />
        <SliderControl label="Dry blend" min={0} max={0.5} step={0.01} value={blend} onChange={setBlend} />
        <SliderControl label="DC block" min={0.02} max={0.4} step={0.01} value={dcBlock} onChange={setDcBlock} />
        <button type="button" className="reset-button" onClick={() => { setDrive(3.2); setThreshold(0.32); setSoftness(0.16); setBlend(0.22); setDcBlock(0.18) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Diode clipping görbe" points={transfer} />
        <WaveformPlot title="Bemenet vs diode kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Diode spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#ff7a90', 0.003)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">A `threshold` a diódák vezetési küszöbének leegyszerűsített megfelelője: itt kezd érdemben hajlani a görbe. Minél lejjebb van, annál hamarabb jön a harapós, pedálos torzításérzet.</div>
        <div className="stat-card">A `softness` azt mutatja meg, mennyire hirtelen fordul át a lineárisból a klippelt szakaszba. Kis értéknél recésebb és agresszívebb, nagyobbnál kerekebb és zeneibb a hang.</div>
        <div className="stat-card">A `dry blend` és a `DC block` gyakori finomítók: az egyik visszahoz egy kevés tiszta tranzienst, a másik az eltolódott munkapont mellékhatásait takarítja. Ettől a torzítás egyszerre maradhat ütős és kevésbé maszatos.</div>
      </div>
    </div>
  )
}

export function LessonDCBlockerAdvancedBlock() {
  const [offset, setOffset] = useState(0.28)
  const [strength, setStrength] = useState(0.18)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () =>
      generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => {
        const base = 0.58 * Math.sin(2 * Math.PI * 110 * time)
        const upper = 0.16 * Math.sin(2 * Math.PI * 1320 * time)
        const transient = index < 40 ? 0.16 * Math.sin(2 * Math.PI * 2800 * time) : 0
        return base + upper + transient + offset
      }),
    [duration, offset],
  )
  const output = useMemo(() => simpleOnePoleHighpass(input, strength), [input, strength])
  const inputDc = useMemo(() => averageSignalLevel(input), [input])
  const outputDc = useMemo(() => averageSignalLevel(output), [output])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="DC offset" min={0} max={0.45} step={0.01} value={offset} onChange={setOffset} />
        <SliderControl label="Blocker strength" min={0.02} max={0.35} step={0.01} value={strength} onChange={setStrength} />
        <button type="button" className="reset-button" onClick={() => { setOffset(0.28); setStrength(0.18) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Eltolt jel (DC offsettal)" points={toSignalPoints(input)} />
        <WaveformPlot title="DC blocker utáni jel" points={toSignalPoints(output)} />
      </div>
      <div className="stats-grid">
        <div className="stat-card">A DC blocker valójában egy nagyon alacsony frekvencián dolgozó magasvágó. Nem a hangszínt akarja formálni, hanem a jel középvonalát húzza vissza nullakörnyékre.</div>
        <div className="stat-card">Ha a jel DC-ben eltolódik, a hullámforma egyik irányba “felül”, ami torzítóknál, kompresszor-detektoroknál és mérőknél félrevezető működést okozhat.</div>
        <div className="stat-card">Bemeneti átlag: {inputDc.toFixed(3)}. DC blocker után: {outputDc.toFixed(3)}. Hallásra ettől a hang kevésbé lesz maszatos, pumpálós vagy furán félrehúzó karakterű.</div>
      </div>
    </div>
  )
}

export function LessonHysteresisAdvancedBlock() {
  const [drive, setDrive] = useState(2.6)
  const [memory, setMemory] = useState(0.58)
  const [bias, setBias] = useState(0.08)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () =>
      generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => {
        const sweep = 0.72 * Math.sin(2 * Math.PI * 110 * time)
        const upper = 0.16 * Math.sin(2 * Math.PI * 1760 * time)
        const transient = index < 36 ? 0.15 * Math.sin(2 * Math.PI * 2800 * time) : 0
        return sweep + upper + transient
      }),
    [duration],
  )
  const [output, loop] = useMemo(() => {
    let state = 0
    const out = input.map((sample) => {
      const target = Math.tanh((sample + bias) * drive + state * memory)
      state += 0.18 * (target - state)
      return state - bias * 0.35
    })

    const ramp = Array.from({ length: 192 }, (_, index) => -1 + (index / 191) * 2)
    let risingState = 0
    const rising = ramp.map((sample) => {
      const target = Math.tanh((sample + bias) * drive + risingState * memory)
      risingState += 0.18 * (target - risingState)
      return { x: (sample + 1) / 2, y: risingState - bias * 0.35 }
    })
    let fallingState = risingState
    const falling = [...ramp].reverse().map((sample) => {
      const target = Math.tanh((sample + bias) * drive + fallingState * memory)
      fallingState += 0.18 * (target - fallingState)
      return { x: (sample + 1) / 2, y: fallingState - bias * 0.35 }
    })
    return [out, Array.from([...rising, ...falling])] as const
  }, [bias, drive, input, memory])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Drive" min={1} max={5} step={0.1} value={drive} onChange={setDrive} />
        <SliderControl label="Memory" min={0} max={0.9} step={0.01} value={memory} onChange={setMemory} />
        <SliderControl label="Bias" min={-0.2} max={0.2} step={0.01} value={bias} onChange={setBias} />
        <button type="button" className="reset-button" onClick={() => { setDrive(2.6); setMemory(0.58); setBias(0.08) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Hiszterézis hurok intuíció" points={loop} />
        <WaveformPlot title="Bemenet vs hiszteretikus kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Hiszterézis spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#79f2c0', 0.003)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">A hiszterézis lényege, hogy a rendszer nem csak az aktuális bemenettől függ, hanem attól is, merre és miből érkezett oda. Ugyanaz a bemeneti érték más kimenetet adhat emelkedő és csökkenő irányban.</div>
        <div className="stat-card">A `memory` növelésével a rendszer jobban “emlékszik” az előző állapotra. Hallásra ettől ragadósabb, lassabban elengedő, mágnesesebb karakter jelenhet meg.</div>
        <div className="stat-card">Ilyen jelenség főleg tape-, transformer- és egyes induktív modelleknél érdekes, ahol a hang nem csak torzabb lesz, hanem kissé késve, tapadósabban reagál.</div>
      </div>
    </div>
  )
}

export function LessonConsoleSaturationAdvancedBlock() {
  const [drive, setDrive] = useState(2.1)
  const [headroom, setHeadroom] = useState(0.72)
  const [evenMix, setEvenMix] = useState(0.18)
  const [transformer, setTransformer] = useState(0.24)
  const [slew, setSlew] = useState(0.16)
  const input = useMemo(() => nonlinearDemoInput(), [])
  const output = useMemo(() => {
    let previous = 0
    return input.map((sample) => {
      const limitedDelta = previous + (sample - previous) * (1 - slew * 0.55)
      const normalized = limitedDelta / Math.max(headroom, 0.2)
      const odd = cubicSoftClipShaper(normalized, drive)
      const even = Math.tanh((normalized + evenMix * 0.18) * drive * 0.85) - evenMix * 0.1
      const shaped = odd * (1 - evenMix) + even * evenMix
      const iron = shaped + transformer * 0.08 * normalized
      previous = iron * headroom
      return previous
    })
  }, [drive, evenMix, headroom, input, slew, transformer])
  const transfer = useMemo(
    () =>
      transferCurvePoints((x) => {
        const normalized = x / Math.max(headroom, 0.2)
        const odd = cubicSoftClipShaper(normalized, drive)
        const even = Math.tanh((normalized + evenMix * 0.18) * drive * 0.85) - evenMix * 0.1
        return (odd * (1 - evenMix) + even * evenMix + transformer * 0.08 * normalized) * headroom
      }),
    [drive, evenMix, headroom, transformer],
  )

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Drive" min={1} max={5} step={0.1} value={drive} onChange={setDrive} />
        <SliderControl label="Headroom" min={0.3} max={1} step={0.01} value={headroom} onChange={setHeadroom} />
        <SliderControl label="Even mix" min={0} max={0.5} step={0.01} value={evenMix} onChange={setEvenMix} />
        <SliderControl label="Transformer" min={0} max={0.5} step={0.01} value={transformer} onChange={setTransformer} />
        <SliderControl label="Slew limit" min={0} max={0.4} step={0.01} value={slew} onChange={setSlew} />
        <button type="button" className="reset-button" onClick={() => { setDrive(2.1); setHeadroom(0.72); setEvenMix(0.18); setTransformer(0.24); setSlew(0.16) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Console transfer görbe" points={transfer} />
        <WaveformPlot title="Bemenet vs console kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Console spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#73f0a8', 0.003)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">A `headroom` itt nem csak hangerő: azt szabja meg, milyen hamar ütközik bele a jel a desk vagy trafó karakterzónájába. Kisebb headroomnál hamarabb jön a sűrűbb, teltebb buszérzet.</div>
        <div className="stat-card">Az `even mix` egy leegyszerűsített aszimmetria-komponens, amivel finoman vaskosabb, kevésbé steril karakter jöhet létre. Hallásra ez sokszor melegebb középtartományként érződik.</div>
        <div className="stat-card">A `transformer` és a `slew limit` azt modellezi, hogy a console jelleg nem puszta waveshaping, hanem kis időfüggő simítás és enyhe vasas dúsítás is lehet benne. Ettől a tranziensek puhábbak, a mix pedig összerendezettebbnek tűnhet.</div>
      </div>
    </div>
  )
}

export function LessonTapeSaturatorAdvancedBlock() {
  const [drive, setDrive] = useState(3)
  const [bias, setBias] = useState(0.18)
  const [hfLoss, setHfLoss] = useState(0.35)
  const [headBump, setHeadBump] = useState(0.22)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () =>
      generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => {
        const base = 0.55 * Math.sin(2 * Math.PI * 110 * time)
        const mids = 0.22 * Math.sin(2 * Math.PI * 1300 * time)
        const highs = 0.16 * Math.sin(2 * Math.PI * 6200 * time)
        const transient = index < 60 ? 0.25 * Math.sin(2 * Math.PI * 2400 * time) : 0
        return base + mids + highs + transient
      }),
    [duration],
  )
  const output = useMemo(() => {
    let previous = 0
    const alpha = 0.15 + hfLoss * 0.55
    return input.map((sample, index) => {
      const lowShelf = headBump * Math.sin((2 * Math.PI * 90 * index) / LESSON_SAMPLE_RATE)
      const biased = sample + bias + lowShelf
      const saturated = Math.tanh(biased * drive)
      previous = previous + alpha * (saturated - previous)
      const hfDamped = saturated - hfLoss * (saturated - previous)
      return hfDamped - bias * 0.45
    })
  }, [input, drive, bias, hfLoss, headBump])
  const transfer = transferCurvePoints((x) => {
    const lowShelf = headBump * 0.25
    const biased = x + bias + lowShelf
    const saturated = Math.tanh(biased * drive)
    return saturated - bias * 0.45
  })
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Drive" min={1} max={8} step={0.1} value={drive} onChange={setDrive} />
        <SliderControl label="Bias" min={0} max={0.45} step={0.01} value={bias} onChange={setBias} />
        <SliderControl label="HF loss" min={0} max={0.8} step={0.01} value={hfLoss} onChange={setHfLoss} />
        <SliderControl label="Head bump" min={0} max={0.5} step={0.01} value={headBump} onChange={setHeadBump} />
        <button type="button" className="reset-button" onClick={() => { setDrive(3); setBias(0.18); setHfLoss(0.35); setHeadBump(0.22) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Tape transfer görbe" points={transfer} />
        <WaveformPlot title="Bemenet vs tape kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Tape saturator FFT spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#f7b267', 0.004)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">A `bias` azt jelenti, hogy nem a görbe közepébe érkezik a jel, hanem kissé eltolva. Ettől aszimmetrikusabb lehet a torzítás, és könnyebben jelennek meg páros harmonikusok, amit az ember gyakran melegebbnek és zeneibbnek hall.</div>
        <div className="stat-card">A `HF loss` a magas frekvenciák lekerekítését szimulálja. Nagyobb drive mellett a tape sokszor nem csak torzít, hanem tompítja is a legfelső sávot, ezért kevésbé lesz karcos vagy éles a hang.</div>
        <div className="stat-card">A `head bump` egy alacsony frekvenciás kiemelés jelleg. Sok tape modellben a fej és a szalag kölcsönhatása ad egy enyhe low-end púpot, amit vastagabb, nagyobb testű hangként érzékelsz.</div>
        <div className="stat-card">Ha a drive nő, akkor egyszerre nő a harmonikus tartalom, a kompressziós jelleg és a magasak lekerekítése. Ettől a hang nem csak torzabb, hanem sűrűbb, közelebbinek és “készebbnek” hat.</div>
      </div>
    </div>
  )
}

export function LessonDIBoxAdvancedBlock() {
  const [cableLength, setCableLength] = useState(6)
  const [noiseAmount, setNoiseAmount] = useState(0.08)
  const [useDI, setUseDI] = useState<'without DI' | 'with DI'>('with DI')
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const source = useMemo(
    () =>
      generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => {
        const dry = 0.68 * Math.sin(2 * Math.PI * 110 * time) + 0.18 * Math.sin(2 * Math.PI * 880 * time)
        const pick = index < 40 ? 0.22 * Math.sin(2 * Math.PI * 2600 * time) * (1 - index / 40) : 0
        return dry + pick
      }),
    [duration],
  )
  const noisyLine = useMemo(
    () =>
      source.map((sample, index) => {
        const cableLoss = 1 - cableLength * 0.018
        const hum = noiseAmount * cableLength * 0.09 * Math.sin((2 * Math.PI * 50 * index) / LESSON_SAMPLE_RATE)
        const rf = noiseAmount * cableLength * 0.05 * Math.sin((2 * Math.PI * 7000 * index) / LESSON_SAMPLE_RATE)
        return sample * cableLoss + hum + rf
      }),
    [source, cableLength, noiseAmount],
  )
  const balancedLine = useMemo(
    () =>
      source.map((sample, index) => {
        const retained = 1 - cableLength * 0.004
        const residualHum = noiseAmount * 0.015 * Math.sin((2 * Math.PI * 50 * index) / LESSON_SAMPLE_RATE)
        return sample * retained + residualHum
      }),
    [source, cableLength, noiseAmount],
  )
  const output = useDI === 'with DI' ? balancedLine : noisyLine

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Jelút" value={useDI} options={['without DI', 'with DI']} onChange={setUseDI} />
        <SliderControl label="Kábelhossz" min={1} max={30} step={1} value={cableLength} unit=" m" onChange={setCableLength} />
        <SliderControl label="Zajos környezet" min={0} max={0.3} step={0.01} value={noiseAmount} onChange={setNoiseAmount} />
        <button type="button" className="reset-button" onClick={() => { setCableLength(6); setNoiseAmount(0.08); setUseDI('with DI') }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Hangszer kimenete (unbalanced)" points={toSignalPoints(source)} />
        <WaveformPlot title={useDI === 'with DI' ? 'DI box utáni balanced jel' : 'Hosszú unbalanced kábel után'} points={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Spektrum a jelút végén" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#7cc6fe', 0.003)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">Unbalanced kábelen a hossz és a környezeti zaj jobban leronthatja a jelet. Hallásra ez brummosabb, tompább és kevésbé fókuszált hangszerhangot eredményezhet.</div>
        <div className="stat-card">A DI box a nagy impedanciás, unbalanced hangszerjelet alakítja át balanced, alacsonyabb impedanciájú jellé. Ettől a jel stabilabban és kiszámíthatóbban érkezik meg a felvételbe.</div>
        <div className="stat-card">Ezért hosszabb kábelutakon kevesebb zaj, brumm és veszteség jelenik meg, vagyis tisztább és nyitottabb marad a felvett DI hang.</div>
      </div>
    </div>
  )
}

export function LessonDrumPhaseAdvancedBlock() {
  const [offsetSamples, setOffsetSamples] = useState(18)
  const [polarity, setPolarity] = useState<'normal' | 'invert bottom'>('invert bottom')
  const length = FFT_SIZE
  const topMic = Array.from({ length }, (_, index) => {
    const center = 100
    const rel = index - center
    const env = Math.exp(-Math.abs(rel) / 35)
    return Math.sin((2 * Math.PI * rel) / 12) * env
  })
  const bottomMicRaw = Array.from({ length }, (_, index) => {
    const shifted = topMic[index - offsetSamples] ?? 0
    return shifted * 0.85
  })
  const bottomMic = polarity === 'invert bottom'
    ? bottomMicRaw.map((sample) => -sample)
    : bottomMicRaw
  const summed = topMic.map((sample, index) => sample + bottomMic[index])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Alsó mikrofon késése" min={0} max={48} step={1} value={offsetSamples} unit=" sample" onChange={setOffsetSamples} />
        <ToggleControl label="Polarity" value={polarity} options={['normal', 'invert bottom']} onChange={setPolarity} />
        <button type="button" className="reset-button" onClick={() => { setOffsetSamples(18); setPolarity('invert bottom') }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Pergő top mic" points={toSignalPoints(topMic)} />
        <WaveformPlot title="Pergő bottom mic" points={toSignalPoints(bottomMic)} />
      </div>
      <WaveformPlot title="Összegzett pergőjel" points={toSignalPoints(normalize(toSignalPoints(summed)).map((point) => point.y))} />
      <SpectrumPlot title="Összegzett spektrum" bars={samplesToSpectrumBars(summed, LESSON_SAMPLE_RATE, 96, '#ff7a90', 0.003)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">A top és bottom pergőmikrofon gyakran eltérő polaritással és eltérő késéssel érkezik. Emiatt a pergő lehet egyszerre vékonyabb és mégis túl zajos, ha rosszul adódnak össze.</div>
        <div className="stat-card">Az alsó mikrofon polaritásfordítása gyakori első lépés, de a sample-alapú igazítás ettől még sokszor kell. Ha eltalálod, visszajön a pergő teste és az ütés eleje.</div>
        <div className="stat-card">A késés változásával a spektrumban más és más kioltási fogak jelennek meg. Hallásra ettől ugrálhat a sodrony csörgése, a punch és a dobozhang.</div>
      </div>
    </div>
  )
}

export function LessonGuitarAmpAdvancedBlock() {
  const [preGain, setPreGain] = useState(3.5)
  const [tone, setTone] = useState(0.55)
  const [resonance, setResonance] = useState(0.45)
  const [sag, setSag] = useState(0.25)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () =>
      generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => {
        const fundamental = 0.52 * Math.sin(2 * Math.PI * 110 * time)
        const pick = index < 80 ? 0.28 * Math.sin(2 * Math.PI * 2600 * time) * (1 - index / 80) : 0
        const body = 0.12 * Math.sin(2 * Math.PI * 330 * time)
        return fundamental + body + pick
      }),
    [duration],
  )
  const [sagTrace, output, resonanceResponse] = useMemo(() => {
    const preEmphasis = simpleOnePoleHighpass(input, 0.06 + tone * 0.16)
    let envelope = 0
    const sagValues: number[] = []
    const saturated = preEmphasis.map((sample) => {
      envelope = Math.max(Math.abs(sample), envelope * (0.992 - sag * 0.01))
      const dynamicDrive = preGain * (1 - sag * 0.35 * envelope)
      sagValues.push(dynamicDrive / preGain)
      return Math.tanh(sample * dynamicDrive)
    })
    const postFilter = simpleOnePoleLowpass(saturated, 0.08 + (1 - tone) * 0.18)
    const lowBand = simpleOnePoleLowpass(postFilter, 0.03)
    const resonanceAmount = resonance * 0.85
    const resonant = postFilter.map((sample, index) => sample + lowBand[index] * resonanceAmount)
    const normalized = resonant.map((sample) => sample * (0.95 / (1 + resonanceAmount * 0.6)))
    const impulse = Array.from({ length: FFT_SIZE }, (_, index) => (index === 0 ? 1 : 0))
    const impulseFiltered = simpleOnePoleLowpass(impulse, 0.08 + (1 - tone) * 0.18)
    const impulseLowBand = simpleOnePoleLowpass(impulseFiltered, 0.03)
    const resonanceImpulse = impulseFiltered.map(
      (sample, index) => (sample + impulseLowBand[index] * resonanceAmount) * (0.95 / (1 + resonanceAmount * 0.6)),
    )
    const response = spectrumFromSignal(resonanceImpulse, LESSON_SAMPLE_RATE, { window: 'none', minAmplitude: 0.000001, normalize: false })
    const reference = spectrumFromSignal(impulse, LESSON_SAMPLE_RATE, { window: 'none', minAmplitude: 0.000001, normalize: false })
    const points = response.slice(0, 96).map((bin, index) => {
      const ref = reference[index]?.amplitude ?? 1e-6
      const db = 20 * Math.log10((bin.amplitude + 1e-6) / (ref + 1e-6))
      return { x: index / 95, y: Math.max(-18, Math.min(18, db)) }
    })
    return [sagValues, normalized, points] as const
  }, [input, preGain, tone, resonance, sag])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Preamp gain" min={1} max={8} step={0.1} value={preGain} onChange={setPreGain} />
        <SliderControl label="Tone" min={0.1} max={0.95} step={0.01} value={tone} onChange={setTone} />
        <SliderControl label="Resonance" min={0} max={1} step={0.01} value={resonance} onChange={setResonance} />
        <SliderControl label="Sag" min={0} max={0.6} step={0.01} value={sag} onChange={setSag} />
        <button type="button" className="reset-button" onClick={() => { setPreGain(3.5); setTone(0.55); setResonance(0.45); setSag(0.25) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Preamp transfer intuíció" points={transferCurvePoints((x) => Math.tanh(x * preGain))} />
        <WaveformPlot title="DI bemenet vs amp kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <div className="split-grid">
        <WaveformPlot title="Sag görbe: pillanatnyi drive visszaesése" points={toSignalPoints(sagTrace.map((value) => (value - 0.7) * 2.4))} />
        <FrequencyResponsePlot title="Végfok / kabinet low-end resonance" points={resonanceResponse} />
      </div>
      <SpectrumPlot title="Amp modell FFT spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#ff9f68', 0.004)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">A `preamp gain` a torzítás mennyiségét növeli, főleg a közép és magas tartományban termelve új harmonikusokat. Ettől a gitár közelebb jön, agresszívebb és sűrűbb lesz.</div>
        <div className="stat-card">A `tone` itt leegyszerűsítve azt modellezi, hogy mennyi magas tartalmat engedsz a torzító elé és után. Felfelé tekerve harapósabb, lefelé tekerve simább és sötétebb lesz a hang.</div>
        <div className="stat-card">A `resonance` itt a végfok-kabinet rendszer alsó tartománybeli visszadomborodását modellezi, ezért felfelé tekerve jobban megjön az alsó test és a palm-mute lökése.</div>
        <div className="stat-card">A `sag` a táp összeroskadásának egyszerű intuíciója: nagy tranziensnél kicsit visszafogja a pillanatnyi drive-ot. Ettől a pengetés eleje puhábban ül be, a játékérzet kicsit “spongyásabb” lesz.</div>
      </div>
    </div>
  )
}

export function LessonAmpClassesAdvancedBlock() {
  const [ampClass, setAmpClass] = useState<'class A' | 'class AB' | 'class C' | 'class D'>('class AB')
  const [drive, setDrive] = useState(2.5)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time) => 0.7 * Math.sin(2 * Math.PI * 110 * time)),
    [duration],
  )
  const processor = useMemo(() => {
    if (ampClass === 'class A') return (x: number) => Math.tanh(x * drive * 0.8)
    if (ampClass === 'class C') return (x: number) => (x > 0.18 ? Math.tanh((x - 0.18) * drive * 2.2) : 0)
    if (ampClass === 'class D') return (x: number) => Math.tanh(x * drive) * 0.9 + Math.sign(x) * 0.04
    return (x: number) => Math.tanh(x * drive * 1.1) + 0.1 * Math.tanh(x * drive * 0.3)
  }, [ampClass, drive])
  const output = useMemo(() => input.map((sample) => processor(sample)), [input, processor])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Amp class" value={ampClass} options={['class A', 'class AB', 'class C', 'class D']} onChange={setAmpClass} />
        <SliderControl label="Drive" min={1} max={6} step={0.1} value={drive} onChange={setDrive} />
        <button type="button" className="reset-button" onClick={() => { setAmpClass('class AB'); setDrive(2.5) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Átviteli karakter" points={transferCurvePoints(processor)} />
        <WaveformPlot title="Bemenet vs kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Osztály-jellegű spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#79f2c0', 0.003)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">Class A: folytonos vezetés, lágyabb, melegebb karakterként szokták érzékelni.</div>
        <div className="stat-card">Class AB: átmenet a hatásfok és a linearitás között, sok gitárerősítőnél tipikus intuíció.</div>
        <div className="stat-card">Class C: erősen nemlineáris, részleges vezetés, audio kimeneten ritka, de torzítási szemléltetésre látványos.</div>
        <div className="stat-card">Class D: kapcsolóüzemű végfok intuíció, önmagában nem ilyen egyszerű görbe, itt csak hallható karakter-modellező közelítés szerepel.</div>
      </div>
    </div>
  )
}

export function LessonOverdrivePedalAdvancedBlock() {
  const [drive, setDrive] = useState(2.8)
  const [symmetry, setSymmetry] = useState(0.15)
  const [tone, setTone] = useState(0.58)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time) => 0.72 * Math.sin(2 * Math.PI * 220 * time) + 0.12 * Math.sin(2 * Math.PI * 440 * time)),
    [duration],
  )
  const output = useMemo(() => {
    const conditioned = simpleOnePoleHighpass(input, 0.025 + tone * 0.07)
    const clipped = conditioned.map((sample) => {
      const biased = sample + symmetry
      const clippedPositive = Math.tanh(biased * drive)
      const clippedNegative = Math.tanh((sample - symmetry * 0.6) * drive)
      return sample >= 0 ? clippedPositive : clippedNegative
    })
    return simpleOnePoleLowpass(clipped, 0.06 + (1 - tone) * 0.14)
  }, [input, drive, symmetry, tone])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Drive" min={1} max={7} step={0.1} value={drive} onChange={setDrive} />
        <SliderControl label="Symmetry" min={0} max={0.45} step={0.01} value={symmetry} onChange={setSymmetry} />
        <SliderControl label="Tone" min={0.1} max={0.95} step={0.01} value={tone} onChange={setTone} />
        <button type="button" className="reset-button" onClick={() => { setDrive(2.8); setSymmetry(0.15); setTone(0.58) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot
          title="Aszimmetrikus clipping görbe"
          points={transferCurvePoints((x) => (x >= 0 ? Math.tanh((x + symmetry) * drive) : Math.tanh((x - symmetry * 0.6) * drive)))}
        />
        <WaveformPlot title="Bemenet vs overdrive kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Overdrive FFT spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#f7b267', 0.004)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">Az aszimmetria közelebb visz az olyan pedálkarakterekhez, ahol a pozitív és negatív félhullám nem ugyanúgy clipelődik. Ettől az overdrive kevésbé steril, inkább éneklőbb és karakteresebb lesz.</div>
        <div className="stat-card">A clipping előtti és utáni szűrés legalább annyira meghatározza a pedál hangját, mint maga a diódás vagy csöves jellegű vágás. Ez dönti el, hogy az eredmény orros-közepes, harapós vagy épp simább érzetű lesz.</div>
      </div>
    </div>
  )
}

export function LessonFuzzAdvancedBlock() {
  const [fuzz, setFuzz] = useState(4.2)
  const [bias, setBias] = useState(0.22)
  const [gate, setGate] = useState(0.08)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => 0.7 * Math.sin(2 * Math.PI * 110 * time) + (index < 70 ? 0.2 * Math.sin(2 * Math.PI * 2500 * time) : 0)),
    [duration],
  )
  const output = useMemo(
    () =>
      input.map((sample) => {
        const biased = sample + bias
        if (Math.abs(biased) < gate) return 0
        const stage = Math.sign(biased) * (1 - Math.exp(-Math.abs(biased) * fuzz * 2.4))
        return Math.tanh(stage * fuzz * 0.8)
      }),
    [input, fuzz, bias, gate],
  )

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Fuzz" min={1} max={8} step={0.1} value={fuzz} onChange={setFuzz} />
        <SliderControl label="Bias" min={0} max={0.45} step={0.01} value={bias} onChange={setBias} />
        <SliderControl label="Gate" min={0} max={0.2} step={0.01} value={gate} onChange={setGate} />
        <button type="button" className="reset-button" onClick={() => { setFuzz(4.2); setBias(0.22); setGate(0.08) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Fuzz görbe" points={transferCurvePoints((x) => {
          const biased = x + bias
          if (Math.abs(biased) < gate) return 0
          const stage = Math.sign(biased) * (1 - Math.exp(-Math.abs(biased) * fuzz * 2.4))
          return Math.tanh(stage * fuzz * 0.8)
        })} />
        <WaveformPlot title="Bemenet vs fuzz kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Fuzz spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#ff7a90', 0.004)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">A fuzz nem csak több torzítás, hanem gyakran gate-szerűbb, agresszívebb és szélsőségesebb, mint az overdrive. Ettől nyersebb, recsegőbb és kevésbé kontrollált érzetű lehet.</div>
        <div className="stat-card">A bias és a gate miatt a lecsengés könnyen szakadóvá, sputteres jellegűvé válhat. Ez az a “széteső”, vintage vagy szándékosan hibás karakter, amit sok fuzznál szeretnek.</div>
      </div>
    </div>
  )
}

export function LessonIRCabinetAdvancedBlock() {
  const [cabType, setCabType] = useState<'bright 4x12' | 'dark 1x12' | 'roomy combo'>('bright 4x12')
  const [mix, setMix] = useState(1)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => {
      const fundamental = 0.65 * Math.sin(2 * Math.PI * 110 * time)
      const harmonics = 0.2 * Math.sin(2 * Math.PI * 880 * time)
      const transient = index < 50 ? 0.3 * Math.sin(2 * Math.PI * 3200 * time) * (1 - index / 50) : 0
      return fundamental + harmonics + transient
    }),
    [duration],
  )
  const ir = useMemo(() => {
    if (cabType === 'dark 1x12') {
      return [0.9, 0.45, 0.18, -0.06, -0.04, 0.03, 0.02, 0.01]
    }
    if (cabType === 'roomy combo') {
      return [0.8, 0.22, 0.11, 0.06, -0.03, 0.04, 0.03, 0.015, 0.01, 0.006]
    }
    return [1, -0.12, 0.2, -0.08, 0.05, -0.03, 0.02]
  }, [cabType])
  const wet = useMemo(() => convolve(input, ir), [input, ir])
  const output = useMemo(() => input.map((sample, index) => sample * (1 - mix) + wet[index] * mix), [input, wet, mix])
  const irSpectrum = useMemo(() => magnitudeResponseFromIR(ir), [ir])
  const drySpectrum = useMemo(() => samplesToSpectrumBars(input, LESSON_SAMPLE_RATE, 96, '#7cc6fe', 0.004), [input])
  const wetSpectrum = useMemo(() => samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#f7b267', 0.004), [output])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Cab / IR" value={cabType} options={['bright 4x12', 'dark 1x12', 'roomy combo']} onChange={setCabType} />
        <SliderControl label="Wet mix" min={0} max={1} step={0.01} value={mix} onChange={setMix} />
        <button type="button" className="reset-button" onClick={() => { setCabType('bright 4x12'); setMix(1) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Impulse response" points={toSignalPoints(ir)} />
        <WaveformPlot title="Száraz vs IR kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <SpectrumPlot title="Cabinet / IR frekvencia-karakter" bars={irSpectrum} mode="line" />
      <div className="split-grid">
        <SpectrumPlot title="Bemeneti spektrum" bars={drySpectrum} mode="line" />
        <SpectrumPlot title="IR utáni spektrum" bars={wetSpectrum} mode="line" />
      </div>
      <div className="stats-grid">
        <div className="stat-card">Az IR lineáris lenyomat. Nem torzít új harmonikusokat, hanem meglévőket emel ki vagy vág vissza. Hallásra ez inkább hangfal-, mikrofon- és térkarakterként jelenik meg, nem új torzításként.</div>
        <div className="stat-card">A bright 4x12 felső-közép fókuszt ad, a dark 1x12 visszafogja a tetejét, a roomy combo pedig enyhébb tér- és lecsengésérzetet hoz.</div>
      </div>
    </div>
  )
}

export function LessonEQAdvancedBlock() {
  const [mode, setMode] = useState<'cut with makeup' | 'boost' | 'tilt'>('cut with makeup')
  const [frequency, setFrequency] = useState(3500)
  const [q, setQ] = useState(1.2)
  const [gainDb, setGainDb] = useState(-8)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () =>
      generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time) => {
        return (
          0.5 * Math.sin(2 * Math.PI * 110 * time) +
          0.3 * Math.sin(2 * Math.PI * 900 * time) +
          0.24 * Math.sin(2 * Math.PI * 3500 * time) +
          0.12 * Math.sin(2 * Math.PI * 7000 * time)
        )
      }),
    [duration],
  )
  const processed = useMemo(() => {
    if (mode === 'tilt') {
      const low = simpleOnePoleLowpass(input, 0.04)
      const high = input.map((sample, index) => sample - low[index])
      return input.map((_, index) => low[index] * 1.1 + high[index] * 0.8)
    }
    const eq = peakingEQ(input, LESSON_SAMPLE_RATE, frequency, q, gainDb)
    if (mode === 'cut with makeup') {
      const makeup = Math.max(1, 1 + Math.abs(gainDb) / 20)
      return eq.map((sample) => sample * makeup)
    }
    return eq
  }, [input, mode, frequency, q, gainDb])
  const response = useMemo(() => {
    if (mode === 'tilt') {
      return Array.from({ length: 96 }, (_, index) => ({
        x: index / 95,
        y: 8 - (index / 95) * 12,
      }))
    }
    return eqResponsePoints(LESSON_SAMPLE_RATE, frequency, q, gainDb)
  }, [mode, frequency, q, gainDb])
  const inputSpectrum = useMemo(() => samplesToSpectrumBars(input, LESSON_SAMPLE_RATE, 96, '#7cc6fe', 0.003), [input])
  const outputSpectrum = useMemo(() => samplesToSpectrumBars(processed, LESSON_SAMPLE_RATE, 96, '#73f0a8', 0.003), [processed])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="EQ mode" value={mode} options={['cut with makeup', 'boost', 'tilt']} onChange={setMode} />
        <SliderControl label="Center freq" min={100} max={10000} step={100} value={frequency} unit=" Hz" onChange={setFrequency} />
        <SliderControl label="Q" min={0.3} max={6} step={0.1} value={q} onChange={setQ} />
        <SliderControl label="Gain" min={-12} max={12} step={1} value={gainDb} unit=" dB" onChange={setGainDb} />
        <button type="button" className="reset-button" onClick={() => { setMode('cut with makeup'); setFrequency(3500); setQ(1.2); setGainDb(-8) }}>Reset</button>
      </div>
      <div className="split-grid">
        <FrequencyResponsePlot title="EQ görbe / frekvencia-válasz" points={response} />
        <WaveformPlot title="Bemenet vs EQ kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(processed)} />
      </div>
      <div className="split-grid">
        <SpectrumPlot title="Bemeneti spektrum" bars={inputSpectrum} mode="line" />
        <SpectrumPlot title="EQ utáni spektrum" bars={outputSpectrum} mode="line" />
      </div>
      <div className="stats-grid">
        <div className="stat-card">Vágás után sokszor érdemes kicsit visszaemelni a teljes szintet, mert a jel tisztább lesz, de halkabbnak is tűnhet.</div>
        <div className="stat-card">A boost és cut nem pszichoakusztikailag ugyanaz: egy keskeny vágás gyakran helyet csinál más elemeknek, míg az emelés hamar zsúfoltságot okozhat.</div>
        <div className="stat-card">A `Q` azt szabja meg, mennyire keskenyen vagy szélesen avatkozol be. Nagy Q-val egy problémás csúcsot tudsz célzottan kezelni, kis Q-val pedig természetesebb, szélesebb tónusváltozást kapsz.</div>
      </div>
    </div>
  )
}

export function LessonLimiterAdvancedBlock() {
  const [thresholdDb, setThresholdDb] = useState(-6)
  const [lookaheadMs, setLookaheadMs] = useState(2)
  const [release, setRelease] = useState(80)
  const [mode, setMode] = useState<'simple limiter' | 'mastering limiter'>('mastering limiter')
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => 0.55 * Math.sin(2 * Math.PI * 110 * time) + (index % 150 < 12 ? 0.9 * Math.sin(2 * Math.PI * 3200 * time) : 0)),
    [duration],
  )
  const [reduction, output] = useMemo(() => {
    let gain = 1
    const lookaheadSamples = Math.max(0, Math.round((lookaheadMs / 1000) * LESSON_SAMPLE_RATE))
    const releaseCoeff = Math.exp(-1 / Math.max(1, (release / 1000) * LESSON_SAMPLE_RATE))
    const thresholdLin = Math.pow(10, thresholdDb / 20)
    const reductionTrace: number[] = []
    const delayed = input.map((_, index) => input[Math.max(0, index - lookaheadSamples)] ?? 0)
    const out = input.map((sample, index) => {
      const detector = mode === 'mastering limiter'
        ? Math.max(...input.slice(index, Math.min(input.length, index + lookaheadSamples + 1)).map((value) => Math.abs(value)))
        : Math.abs(sample)
      const needed = Math.min(1, thresholdLin / Math.max(detector, thresholdLin))
      gain = needed < gain ? needed : releaseCoeff * gain + (1 - releaseCoeff) * 1
      reductionTrace.push(1 - gain)
      return delayed[index] * gain
    })
    return [reductionTrace, out] as const
  }, [input, thresholdDb, lookaheadMs, release, mode])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Limiter" value={mode} options={['simple limiter', 'mastering limiter']} onChange={setMode} />
        <SliderControl label="Threshold" min={-12} max={0} step={1} value={thresholdDb} unit=" dB" onChange={setThresholdDb} />
        <SliderControl label="Lookahead" min={0} max={8} step={0.5} value={lookaheadMs} unit=" ms" onChange={setLookaheadMs} />
        <SliderControl label="Release" min={10} max={220} step={5} value={release} unit=" ms" onChange={setRelease} />
        <button type="button" className="reset-button" onClick={() => { setMode('mastering limiter'); setThresholdDb(-6); setLookaheadMs(2); setRelease(80) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Bemenet vs limiter kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
        <WaveformPlot title="Gain reduction" points={toSignalPoints(reduction.map((v) => v * 1.6 - 0.8))} />
      </div>
      <SpectrumPlot title="Limiter utáni spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#73f0a8', 0.003)} mode="line" />
      <div className="stats-grid">
        <div className="stat-card">A limiter célja a csúcsok megfogása úgy, hogy a plafon fölé semmi ne menjen. Ettől nagyobb átlagos hangosságot érhetsz el kontrolláltabb kimenettel.</div>
        <div className="stat-card">A sima limiter csak akkor reagál, amikor már megjött a csúcs, ezért hajlamosabb tompítani vagy torzítani a tranziens elejét. Hallásra ez laposabb, kevésbé ütős attackot okozhat.</div>
        <div className="stat-card">A mastering limiter lookahead-del előre látja a közelgő peaket, ezért ugyanazt a plafont tisztábban tudja tartani. Emiatt hangos maradhat a mix úgy, hogy kevésbé érzed összelapítottnak.</div>
      </div>
    </div>
  )
}

export function LessonClipperAdvancedBlock() {
  const [style, setStyle] = useState<'simple hard' | 'mastering clipper'>('mastering clipper')
  const [ceiling, setCeiling] = useState(0.7)
  const [drive, setDrive] = useState(1.35)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => 0.6 * Math.sin(2 * Math.PI * 110 * time) + (index % 170 < 14 ? 0.9 * Math.sin(2 * Math.PI * 2800 * time) : 0)),
    [duration],
  )
  const processor = useMemo(() => {
    if (style === 'simple hard') {
      return (x: number) => Math.max(-ceiling, Math.min(ceiling, x * drive))
    }
    return (x: number) => {
      const pushed = x * drive
      const shaped = Math.tanh(pushed / Math.max(0.05, ceiling)) * ceiling
      return Math.max(-ceiling, Math.min(ceiling, shaped * 0.98))
    }
  }, [style, ceiling, drive])
  const output = useMemo(() => input.map((sample) => processor(sample)), [input, processor])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Clipper" value={style} options={['simple hard', 'mastering clipper']} onChange={setStyle} />
        <SliderControl label="Ceiling" min={0.3} max={1} step={0.01} value={ceiling} onChange={setCeiling} />
        <SliderControl label="Drive" min={1} max={2.4} step={0.05} value={drive} onChange={setDrive} />
        <button type="button" className="reset-button" onClick={() => { setStyle('mastering clipper'); setCeiling(0.7); setDrive(1.35) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Clipper görbe" points={transferCurvePoints(processor)} />
        <WaveformPlot title="Bemenet vs clipper kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <div className="split-grid">
        <SpectrumPlot title="Bemeneti spektrum" bars={samplesToSpectrumBars(input, LESSON_SAMPLE_RATE, 96, '#7cc6fe', 0.003)} mode="line" />
        <SpectrumPlot title="Clipper spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#ff9f68', 0.003)} mode="line" />
      </div>
      <div className="stats-grid">
        <div className="stat-card">A sima hard clipper brutálisabb és könnyebben termel durva magas harmonikusokat. Emiatt hangosnak és agresszívnek hat, de hamar recéssé vagy szúrósan fényessé válhat.</div>
        <div className="stat-card">A mastering clipper jellemzően már a plafon előtt elkezdi lágyabban hajlítani a csúcsot, ezért ugyanannyi peak-csökkentés mellett kevésbé recés érzetű lehet.</div>
        <div className="stat-card">A `drive` és a `ceiling` együtt adják meg, mennyire előfeszített a vágás: ez különbözteti meg a puszta mintavágástól a tudatos loudness-eszközt. Ettől dől el, hogy inkább csak csúcsot faragsz, vagy már hallható karaktert is adsz.</div>
        <div className="stat-card">A `0.5` ceiling nem univerzális szabály. Akkor szokott felbukkanni, amikor a belső DSP skála `-1...1`, és a tervező fél headroomot akar hagyni a clipper körül, vagy oda van normalizálva a következő fokozat optimális munkapontja, ami hallásra biztonságosabb, kevésbé széteső működést adhat.</div>
      </div>
    </div>
  )
}

export function LessonCompressorAdvancedBlock() {
  const [compType, setCompType] = useState<'opto' | 'vari-mu' | 'vca' | 'fet'>('vca')
  const [thresholdDb, setThresholdDb] = useState(-18)
  const [ratio, setRatio] = useState(4)
  const [attack, setAttack] = useState(15)
  const [release, setRelease] = useState(120)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => {
      const base = 0.35 * Math.sin(2 * Math.PI * 110 * time)
      const phraseEnv = 0.45 + 0.45 * Math.sin((2 * Math.PI * index) / 260)
      const transient = index % 170 < 18 ? 0.45 * Math.sin(2 * Math.PI * 2500 * time) : 0
      return base * phraseEnv + transient
    }),
    [duration],
  )
  const [reductionTrace, output] = useMemo(() => {
    let env = 0
    let gain = 1
    const attackCoeff = Math.exp(-1 / Math.max(1, attack))
    const releaseCoeff = Math.exp(-1 / Math.max(1, release))
    const typeFactor = compType === 'opto' ? 0.75 : compType === 'vari-mu' ? 0.6 : compType === 'fet' ? 1.2 : 1
    const reductions: number[] = []
    const out = input.map((sample) => {
      const rectified = Math.abs(sample)
      env = rectified > env ? attackCoeff * env + (1 - attackCoeff) * rectified : releaseCoeff * env + (1 - releaseCoeff) * rectified
      const envDb = 20 * Math.log10(env + 1e-6)
      const overDb = Math.max(0, envDb - thresholdDb)
      const gainReductionDb = overDb - overDb / Math.max(1, ratio * typeFactor)
      const targetGain = Math.pow(10, -gainReductionDb / 20)
      const smooth = compType === 'opto' ? 0.03 : compType === 'vari-mu' ? 0.05 : compType === 'fet' ? 0.18 : 0.1
      gain += (targetGain - gain) * smooth
      reductions.push(1 - gain)
      return sample * gain
    })
    return [reductions, out] as const
  }, [input, thresholdDb, ratio, attack, release, compType])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Compressor" value={compType} options={['opto', 'vari-mu', 'vca', 'fet']} onChange={setCompType} />
        <SliderControl label="Threshold" min={-36} max={0} step={1} value={thresholdDb} unit=" dB" onChange={setThresholdDb} />
        <SliderControl label="Ratio" min={1} max={12} step={0.5} value={ratio} onChange={setRatio} />
        <SliderControl label="Attack" min={1} max={80} step={1} value={attack} unit=" ms" onChange={setAttack} />
        <SliderControl label="Release" min={20} max={300} step={5} value={release} unit=" ms" onChange={setRelease} />
        <button type="button" className="reset-button" onClick={() => { setCompType('vca'); setThresholdDb(-18); setRatio(4); setAttack(15); setRelease(120) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Kompresszor transfer intuíció" points={compressorTransferPoints({ thresholdDb, ratio, knee: compType === 'opto' ? 10 : 4 })} />
        <WaveformPlot title="Bemenet vs kompresszált kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <WaveformPlot title="Gain reduction görbe" points={toSignalPoints(reductionTrace.map((value) => value * 1.6 - 0.8))} />
      <div className="stats-grid">
        <div className="stat-card">Opto: lassabb, simább, programfüggő érzetű reakció.</div>
        <div className="stat-card">Vari-mu: lágyabb arányváltás, “ragasztóbb” kompresszióérzet.</div>
        <div className="stat-card">VCA: kontrollált, pontos, modern busz-kompresszor jelleg.</div>
        <div className="stat-card">FET: gyors, agresszív, tranziensfogó és karakteres működés.</div>
      </div>
    </div>
  )
}

export function LessonFilterAdvancedBlock() {
  const [cutoff, setCutoff] = useState(1800)
  const [resonance, setResonance] = useState(0.8)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time) => 0.4 * Math.sin(2 * Math.PI * 220 * time) + 0.26 * Math.sin(2 * Math.PI * 1200 * time) + 0.22 * Math.sin(2 * Math.PI * 4200 * time)),
    [duration],
  )
  const output = useMemo(() => biquadLowpass(input, LESSON_SAMPLE_RATE, cutoff, Math.max(0.3, resonance)), [input, cutoff, resonance])
  const response = useMemo(() => filterResponseBars(LESSON_SAMPLE_RATE, cutoff, Math.max(0.3, resonance)), [cutoff, resonance])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Cutoff" min={100} max={12000} step={100} value={cutoff} unit=" Hz" onChange={setCutoff} />
        <SliderControl label="Resonance" min={0.3} max={4} step={0.1} value={resonance} onChange={setResonance} />
        <button type="button" className="reset-button" onClick={() => { setCutoff(1800); setResonance(0.8) }}>Reset</button>
      </div>
      <div className="split-grid">
        <SpectrumPlot title="Filter görbe / rezonancia" bars={response} mode="line" />
        <WaveformPlot title="Bemenet vs szűrt kimenet" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      </div>
      <div className="split-grid">
        <SpectrumPlot title="Bemeneti spektrum" bars={samplesToSpectrumBars(input, LESSON_SAMPLE_RATE, 96, '#7cc6fe', 0.003)} mode="line" />
        <SpectrumPlot title="Szűrt spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#ff9f68', 0.003)} mode="line" />
      </div>
    </div>
  )
}

export function LessonEnvelopeFollowerAdvancedBlock() {
  const [attack, setAttack] = useState(10)
  const [release, setRelease] = useState(90)
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(
    () => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time, index) => {
      const pulse = index % 180 < 28 ? 0.55 * Math.sin(2 * Math.PI * 180 * time) : 0.18 * Math.sin(2 * Math.PI * 180 * time)
      return pulse
    }),
    [duration],
  )
  const envelope = useMemo(() => {
    let env = 0
    const attackCoeff = Math.exp(-1 / Math.max(1, attack))
    const releaseCoeff = Math.exp(-1 / Math.max(1, release))
    return input.map((sample) => {
      const rectified = Math.abs(sample)
      env = rectified > env ? attackCoeff * env + (1 - attackCoeff) * rectified : releaseCoeff * env + (1 - releaseCoeff) * rectified
      return env
    })
  }, [input, attack, release])

  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Attack" min={1} max={80} step={1} value={attack} unit=" ms" onChange={setAttack} />
        <SliderControl label="Release" min={10} max={220} step={5} value={release} unit=" ms" onChange={setRelease} />
        <button type="button" className="reset-button" onClick={() => { setAttack(10); setRelease(90) }}>Reset</button>
      </div>
      <WaveformPlot title="Jel és envelope" points={toSignalPoints(input)} overlay={toSignalPoints(envelope.map((v) => v * 0.95))} />
      <div className="stats-grid">
        <div className="stat-card">Az envelope follower a jel amplitúdóburkát követi, nem a gyors rezgést magát. Emiatt a processzor nem a hangmagasságra, hanem a hangerőmozgásra reagál.</div>
        <div className="stat-card">Ez alap sok más effektben is: kompresszor, auto-wah, transient shaper, sidechain.</div>
      </div>
    </div>
  )
}

export function LessonDistortionBlock() {
  const [drive, setDrive] = useState(2.5)
  const [outputGain, setOutputGain] = useState(0.8)
  const [shaper, setShaper] = useState<'tanh' | 'hard clip' | 'arctan' | 'cubic'>('tanh')
  const duration = FFT_SIZE / LESSON_SAMPLE_RATE
  const input = useMemo(() => generateBaseSamples(LESSON_SAMPLE_RATE, duration, (time) => 0.7 * Math.sin(2 * Math.PI * 220 * time)), [duration])
  const output = useMemo(() => {
    const process = (sample: number) => {
      if (shaper === 'hard clip') return hardClipShaper(sample, drive)
      if (shaper === 'arctan') return arctanShaper(sample, drive)
      if (shaper === 'cubic') return cubicSoftClipShaper(sample, drive)
      return tanhShaper(sample, drive)
    }
    return input.map((sample) => process(sample) * outputGain)
  }, [input, shaper, drive, outputGain])
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Waveshaper" value={shaper} options={['tanh', 'hard clip', 'arctan', 'cubic']} onChange={setShaper} />
        <SliderControl label="Drive" min={1} max={10} step={0.1} value={drive} onChange={setDrive} />
        <SliderControl label="Output gain" min={0.2} max={1.5} step={0.05} value={outputGain} onChange={setOutputGain} />
        <button type="button" className="reset-button" onClick={() => { setDrive(2.5); setOutputGain(0.8); setShaper('tanh') }}>Reset</button>
      </div>
      <WaveformPlot title="Bemeneti és kimeneti jel" points={toSignalPoints(input)} overlay={toSignalPoints(output)} />
      <div className="split-grid">
        <WaveformPlot
          title="Waveshaper karakterisztika"
          points={transferCurvePoints((x) => {
            if (shaper === 'hard clip') return hardClipShaper(x, drive)
            if (shaper === 'arctan') return arctanShaper(x, drive)
            if (shaper === 'cubic') return cubicSoftClipShaper(x, drive)
            return tanhShaper(x, drive)
          })}
        />
        <SpectrumPlot title="Kimeneti FFT spektrum" bars={samplesToSpectrumBars(output, LESSON_SAMPLE_RATE, 96, '#ff9f68')} mode="line" />
      </div>
    </div>
  )
}

export function LessonAliasingBlock() {
  const [sampleRate, setSampleRate] = useState(48_000)
  const [oversampling, setOversampling] = useState<'off' | '2x' | '4x' | '8x'>('off')
  const baseFrequency = 5000
  const factor = oversampling === 'off' ? 1 : Number(oversampling.replace('x', ''))
  const effectiveRate = sampleRate * factor
  const harmonics = Array.from({ length: 8 }, (_, index) => {
    const order = index + 1
    const sourceFrequency = baseFrequency * order
    return {
      frequency: mirrorFrequency(sourceFrequency, sampleRate),
      amplitude: 1 / order,
      label: `${order}h`,
      color: sourceFrequency > sampleRate / 2 ? '#ff7a90' : '#79f2c0',
      ghost: sourceFrequency > sampleRate / 2,
    }
  })
  const protectedHarmonics = Array.from({ length: 8 }, (_, index) => {
    const order = index + 1
    const sourceFrequency = baseFrequency * order
    return {
      frequency: mirrorFrequency(sourceFrequency, effectiveRate) / factor,
      amplitude: 1 / order,
      label: `${order}h`,
      color: '#7cc6fe',
    }
  })
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Sample rate" value={`${sampleRate}` as '44100' | '48000' | '96000'} options={['44100', '48000', '96000']} onChange={(value) => setSampleRate(Number(value))} />
        <ToggleControl label="Oversampling" value={oversampling} options={['off', '2x', '4x', '8x']} onChange={setOversampling} />
        <button type="button" className="reset-button" onClick={() => { setSampleRate(48_000); setOversampling('off') }}>Reset</button>
      </div>
      <SpectrumPlot title="Harmonikusok, Nyquist és aliasing" bars={oversampling === 'off' ? harmonics : protectedHarmonics} markers={[{ frequency: sampleRate / 2, label: 'Nyquist', color: '#ff7a90' }]} />
      <div className="stats-grid">
        <div className="stat-card">Nyquist: {(sampleRate / 2 / 1000).toFixed(2)} kHz</div>
        <div className="stat-card">Effektív belső sample rate oversamplinggel: {(effectiveRate / 1000).toFixed(1)} kHz</div>
        <div className="stat-card">Alaphang: {(baseFrequency / 1000).toFixed(1)} kHz. A torzító ennek egész számú többszöröseit gyártja.</div>
        <div className="stat-card">Ha egy harmonikus Nyquist fölé kerül, a rendszer azt nem tudja helyesen reprezentálni, ezért visszatükröződik a hallható sávba.</div>
      </div>
      <div className="stat-row">
        {harmonics.slice(0, 4).map((harmonic, index) => {
          const sourceFrequency = baseFrequency * (index + 1)
          return (
            <div key={sourceFrequency} className="stat-card">
              {index + 1}. harmonikus: {(sourceFrequency / 1000).toFixed(1)} kHz
              {' -> '}
              alias hely: {(harmonic.frequency / 1000).toFixed(1)} kHz
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function LessonPhaseBlock() {
  const [phaseDegrees, setPhaseDegrees] = useState(90)
  const duration = 0.02
  const phaseRadians = (phaseDegrees / 180) * Math.PI
  const first = generateSineWave({ amplitude: 1, frequency: 220, phase: 0, sampleRate: LESSON_SAMPLE_RATE, duration })
  const second = generateSineWave({ amplitude: 1, frequency: 220, phase: phaseRadians, sampleRate: LESSON_SAMPLE_RATE, duration })
  const sum = sumSignals([first, second]).map((point) => ({ ...point, y: point.y / 2 }))
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Fáziseltolás" min={0} max={360} step={1} value={phaseDegrees} unit="°" onChange={setPhaseDegrees} />
        <button type="button" className="reset-button" onClick={() => setPhaseDegrees(90)}>Reset</button>
      </div>
      <WaveformPlot title="Két szinusz és az összegük" points={toPlot(first, duration)} overlay={toPlot(second, duration)} samples={toPlot(sum, duration)} />
      <div className="stats-grid">
        <div className="stat-card">0°: teljes erősítés</div>
        <div className="stat-card">90°: részleges eltérés</div>
        <div className="stat-card">180°: kioltás</div>
        <div className="stat-card">Összeg várható gainje: {Math.abs(phaseCancellationGain(phaseRadians)).toFixed(2)}x</div>
      </div>
    </div>
  )
}

export function LessonDelayBlock() {
  const [sampleRate, setSampleRate] = useState(48_000)
  const [delaySamples, setDelaySamples] = useState(48)
  const length = 256
  const burst = Array.from({ length }, (_, index) => {
    const center = 36
    const width = 18
    if (Math.abs(index - center) > width) return 0
    return Math.sin((2 * Math.PI * (index - center)) / 10) * (1 - Math.abs(index - center) / width)
  })
  const delayed = Array.from({ length }, (_, index) => burst[index - delaySamples] ?? 0)
  const summed = burst.map((sample, index) => sample + delayed[index])
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <ToggleControl label="Sample rate" value={`${sampleRate}` as '44100' | '48000' | '96000'} options={['44100', '48000', '96000']} onChange={(value) => setSampleRate(Number(value))} />
        <SliderControl label="Delay" min={0} max={128} step={1} value={delaySamples} unit=" sample" onChange={setDelaySamples} />
        <button type="button" className="reset-button" onClick={() => { setSampleRate(48_000); setDelaySamples(48) }}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Eredeti rövid hullámcsomag" points={toSignalPoints(burst)} />
        <WaveformPlot title="Késleltetett másolat" points={toSignalPoints(delayed)} />
      </div>
      <WaveformPlot title="Összeg és időbeli eltolás" points={toSignalPoints(burst)} overlay={toSignalPoints(delayed)} samples={toSignalPoints(summed)} />
      <div className="stats-grid">
        <div className="stat-card">Delay: {samplesToMilliseconds(delaySamples, sampleRate).toFixed(3)} ms</div>
        <div className="stat-card">1 sample @ 44.1 kHz: {samplesToMilliseconds(1, 44_100).toFixed(4)} ms</div>
        <div className="stat-card">1 sample @ 48 kHz: {samplesToMilliseconds(1, 48_000).toFixed(4)} ms</div>
        <div className="stat-card">1 sample @ 96 kHz: {samplesToMilliseconds(1, 96_000).toFixed(4)} ms</div>
        <div className="stat-card">Ugyanaz a sample delay magasabb sample rate-en rövidebb valódi időnek felel meg.</div>
        <div className="stat-card">Ezért sample offsetből könnyen lesz fáziseltérés, comb filtering vagy DI+amp elcsúszás.</div>
      </div>
    </div>
  )
}

export function LessonCombBlock() {
  const [delaySamples, setDelaySamples] = useState(24)
  const length = FFT_SIZE
  const source = Array.from({ length }, (_, index) => Math.sin((2 * Math.PI * index) / 80) + 0.4 * Math.sin((2 * Math.PI * index) / 22))
  const delayed = Array.from({ length }, (_, index) => source[index - delaySamples] ?? 0)
  const summed = source.map((sample, index) => sample + delayed[index] * 0.8)
  return (
    <div className="lesson-stack">
      <div className="controls-grid">
        <SliderControl label="Delay" min={1} max={96} step={1} value={delaySamples} unit=" sample" onChange={setDelaySamples} />
        <button type="button" className="reset-button" onClick={() => setDelaySamples(24)}>Reset</button>
      </div>
      <div className="split-grid">
        <WaveformPlot title="Eredeti jel" points={toSignalPoints(normalize(toSignalPoints(source)).map((point) => point.y))} />
        <WaveformPlot title="Késleltetett másolat" points={toSignalPoints(normalize(toSignalPoints(delayed)).map((point) => point.y))} />
      </div>
      <WaveformPlot title="Forrás + késleltetett másolat összege" points={toSignalPoints(normalize(toSignalPoints(summed)).map((point) => point.y))} />
      <SpectrumPlot title="Comb filter spektrum" bars={samplesToSpectrumBars(summed, LESSON_SAMPLE_RATE, 96, '#ff7a90', 0.005)} mode="line" />
    </div>
  )
}
