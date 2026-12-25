import type { Color } from './colors'

export type Family = {
  key: string
  kanji: string
  label: string
}

/** Colour families, in the order the cloth shows them. */
export const families: Family[] = [
  { key: 'aka', kanji: '赤', label: 'Reds' },
  { key: 'daidai', kanji: '橙', label: 'Oranges' },
  { key: 'cha', kanji: '茶', label: 'Browns' },
  { key: 'ki', kanji: '黄', label: 'Yellows' },
  { key: 'midori', kanji: '緑', label: 'Greens' },
  { key: 'ao', kanji: '青', label: 'Blues' },
  { key: 'murasaki', kanji: '紫', label: 'Purples' },
  { key: 'nezumi', kanji: '鼠', label: 'Greys and neutrals' },
]

const NEUTRAL = families.length - 1

export type ColorTraits = {
  /** Index in `families`. */
  family: number
  /** HSL hue, in degrees. */
  hue: number
  /** HSL lightness, from 0 to 1. */
  lightness: number
  /** OKLab perceptual lightness, from 0 to 1. */
  perceivedLightness: number
  /** HSL saturation, from 0 to 1. */
  saturation: number
}

const toRgb = (hex: string) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255) as [
    number,
    number,
    number,
  ]

const toLinear = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4

/** Lightness, green to red, blue to yellow: distances between them follow what the eye sees. */
export type OkLab = [lightness: number, a: number, b: number]

export const oklabOf = (hex: string): OkLab => {
  const [r, g, b] = toRgb(hex).map(toLinear) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** OKLab L, the same lightness the oklch() text colour trick of the site reads. */
export const perceivedLightnessOf = (hex: string) => oklabOf(hex)[0]

/** WCAG relative luminance, from 0 for black to 1 for white. */
export const relativeLuminanceOf = (hex: string) => {
  const [r, g, b] = toRgb(hex).map(toLinear) as [number, number, number]

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Black or white, whichever reads best on the colour. The two contrast ratios cross at a
 * luminance of about 0.18, where both are above 4.5:1, so text always meets WCAG AA.
 */
export const inkFor = (hex: string) => (relativeLuminanceOf(hex) > 0.179 ? '#000000' : '#FFFFFF')

const hueOf = ([r, g, b]: [number, number, number], max: number, delta: number) => {
  if (delta === 0) {
    return 0
  }

  const sector =
    max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4

  return (sector * 60 + 360) % 360
}

const familyOf = (hue: number, saturation: number, lightness: number, max: number) => {
  if (saturation < 0.14 || lightness < 0.12 || lightness > 0.94) {
    return NEUTRAL
  }
  if (hue >= 335 || hue < 12) {
    return 0
  }
  if (hue < 40) {
    return max < 0.72 || saturation < 0.4 ? 2 : 1
  }
  if (hue < 72) {
    return max < 0.62 || saturation < 0.3 ? 2 : 3
  }
  if (hue < 165) {
    return 4
  }

  return hue < 250 ? 5 : 6
}

export const traitsOf = (hex: string): ColorTraits => {
  const rgb = toRgb(hex)
  const max = Math.max(...rgb)
  const min = Math.min(...rgb)
  const delta = max - min
  const lightness = (max + min) / 2
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1))
  const hue = hueOf(rgb, max, delta)

  return {
    family: familyOf(hue, saturation, lightness, max),
    hue,
    lightness,
    perceivedLightness: perceivedLightnessOf(hex),
    saturation,
  }
}

/** Romaji for display: the slug without its homophone suffix, capitalised. */
export const romajiOf = ({ hepburn }: Pick<Color, 'hepburn'>) => {
  const name = hepburn.replace(/-\d+$/, '')

  return name.charAt(0).toUpperCase() + name.slice(1)
}

/**
 * Colours by family, then by hue in 12° steps, then from light to dark
 * (neutrals only from light to dark), so that the cloth reads as gradients.
 */
export const sortForCloth = <T extends Pick<Color, 'hex'>>(list: readonly T[]): T[] => {
  const withTraits = list.map((color) => ({ color, traits: traitsOf(color.hex) }))

  return withTraits
    .sort(
      (a, b) =>
        a.traits.family - b.traits.family ||
        (a.traits.family === NEUTRAL
          ? 0
          : Math.round(a.traits.hue / 12) - Math.round(b.traits.hue / 12)) ||
        b.traits.perceivedLightness - a.traits.perceivedLightness,
    )
    .map(({ color }) => color)
}
