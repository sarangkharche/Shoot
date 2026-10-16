// Colours are browser resolved sRGB channels in [0, 1], with an alpha channel.
export function assertColor(color) {
  if (!Array.isArray(color) || color.length !== 4 || color.some(value => !Number.isFinite(value) || value < 0 || value > 1)) {
    throw new TypeError('Expected four finite sRGB and alpha channels between 0 and 1')
  }
  return color
}

export function composite(foreground, background) {
  assertColor(foreground)
  assertColor(background)
  const alpha = foreground[3] + background[3] * (1 - foreground[3])
  if (!alpha) return [0, 0, 0, 0]
  return [...foreground.slice(0, 3).map((channel, index) => (channel * foreground[3] + background[index] * background[3] * (1 - foreground[3])) / alpha), alpha]
}

export function luminance(color) {
  assertColor(color)
  if (color[3] !== 1) throw new TypeError('Composite transparent colours against their actual background first')
  const channels = color.slice(0, 3).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

export function contrastRatio(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return (values[0] + 0.05) / (values[1] + 0.05)
}

export function passesContrast(ratio, threshold) {
  if (!Number.isFinite(ratio) || !Number.isFinite(threshold) || ratio < 1 || threshold < 1) throw new TypeError('Contrast ratio and threshold must be finite and at least 1')
  return ratio >= threshold
}
