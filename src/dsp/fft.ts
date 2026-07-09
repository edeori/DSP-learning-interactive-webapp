import type { SpectrumBar } from '../types/dsp'

type Complex = {
  re: number
  im: number
}

function reverseBits(value: number, bits: number) {
  let reversed = 0
  for (let index = 0; index < bits; index += 1) {
    reversed = (reversed << 1) | (value & 1)
    value >>= 1
  }
  return reversed
}

export function fftReal(input: number[]) {
  const size = input.length
  if ((size & (size - 1)) !== 0) {
    throw new Error('FFT input length must be a power of two')
  }

  const bits = Math.log2(size)
  const data: Complex[] = Array.from({ length: size }, (_, index) => {
    const reversedIndex = reverseBits(index, bits)
    return { re: input[reversedIndex], im: 0 }
  })

  for (let blockSize = 2; blockSize <= size; blockSize *= 2) {
    const halfSize = blockSize / 2
    const angleStep = (-2 * Math.PI) / blockSize

    for (let start = 0; start < size; start += blockSize) {
      for (let k = 0; k < halfSize; k += 1) {
        const even = data[start + k]
        const odd = data[start + k + halfSize]
        const angle = angleStep * k
        const twiddleRe = Math.cos(angle)
        const twiddleIm = Math.sin(angle)
        const tempRe = twiddleRe * odd.re - twiddleIm * odd.im
        const tempIm = twiddleRe * odd.im + twiddleIm * odd.re

        data[start + k] = {
          re: even.re + tempRe,
          im: even.im + tempIm,
        }
        data[start + k + halfSize] = {
          re: even.re - tempRe,
          im: even.im - tempIm,
        }
      }
    }
  }

  return data
}

export function hannWindow(input: number[]) {
  const length = input.length
  return input.map((value, index) => {
    const factor = 0.5 * (1 - Math.cos((2 * Math.PI * index) / (length - 1)))
    return value * factor
  })
}

export function spectrumFromSignal(
  samples: number[],
  sampleRate: number,
  options?: {
    normalize?: boolean
    limitBins?: number
    window?: 'hann' | 'none'
    minAmplitude?: number
  },
) {
  const windowed = options?.window === 'hann' ? hannWindow(samples) : samples
  const fft = fftReal(windowed)
  const binCount = fft.length / 2
  const raw = Array.from({ length: binCount }, (_, index) => {
    const value = fft[index]
    const magnitude = Math.sqrt(value.re * value.re + value.im * value.im) / samples.length
    return {
      frequency: (index * sampleRate) / samples.length,
      amplitude: magnitude * 2,
    }
  })

  const maxAmplitude = Math.max(...raw.map((bin) => bin.amplitude), 1e-6)
  const minAmplitude = options?.minAmplitude ?? 0
  const limited = raw
    .filter((bin) => bin.amplitude >= minAmplitude)
    .slice(0, options?.limitBins ?? raw.length)

  if (options?.normalize === false) {
    return limited
  }

  return limited.map((bin) => ({
    ...bin,
    amplitude: bin.amplitude / maxAmplitude,
  }))
}

export function downsample(signal: number[], factor: number) {
  return signal.filter((_, index) => index % factor === 0)
}

export function spectrumToBars(
  spectrum: Array<{ frequency: number; amplitude: number }>,
  count = 64,
  color = '#79f2c0',
): SpectrumBar[] {
  if (spectrum.length <= count) {
    return spectrum.map((bin) => ({
      frequency: bin.frequency,
      amplitude: bin.amplitude,
      color,
    }))
  }

  const bucketSize = Math.ceil(spectrum.length / count)
  return Array.from({ length: count }, (_, bucketIndex) => {
    const slice = spectrum.slice(bucketIndex * bucketSize, (bucketIndex + 1) * bucketSize)
    const amplitude = Math.max(...slice.map((bin) => bin.amplitude), 0)
    const frequency = slice[Math.floor(slice.length / 2)]?.frequency ?? 0
    return { frequency, amplitude, color }
  })
}
