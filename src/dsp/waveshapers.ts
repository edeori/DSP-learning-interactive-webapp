export function tanhShaper(x: number, drive: number) {
  return Math.tanh(x * drive)
}

export function hardClipShaper(x: number, drive: number) {
  const y = x * drive
  return Math.max(-1, Math.min(1, y))
}

export function arctanShaper(x: number, drive: number) {
  return (2 / Math.PI) * Math.atan(x * drive)
}

export function cubicSoftClipShaper(x: number, drive: number) {
  const y = x * drive
  if (Math.abs(y) >= 1) {
    return Math.sign(y) * (2 / 3)
  }
  return y - (y * y * y) / 3
}
