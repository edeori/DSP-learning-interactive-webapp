export function phaseCancellationGain(phaseRadians: number) {
  return 2 * Math.cos(phaseRadians / 2)
}
