export function mirrorFrequency(frequency: number, sampleRate: number) {
  const nyquist = sampleRate / 2
  if (frequency <= nyquist) {
    return frequency
  }

  const wrapped = ((frequency + nyquist) % sampleRate) - nyquist
  return Math.abs(wrapped)
}
