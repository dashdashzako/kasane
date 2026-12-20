import { describe, expect, it } from 'vitest'

import { colors, defaultColor, findColorByHepburn } from './colors'

const duplicatesOf = (key: keyof (typeof colors)[number]) => {
  const values = colors.map((color) => color[key])

  return values.filter((value, index) => values.indexOf(value) !== index)
}

describe('colors', () => {
  it('has unique hepburn slugs, used in URLs and element ids', () => {
    expect(duplicatesOf('hepburn')).toEqual([])
  })

  it('has unique hex codes', () => {
    expect(duplicatesOf('hex')).toEqual([])
  })

  it.each(colors)('$hepburn has a valid uppercase hex code', ({ hex }) => {
    expect(hex).toMatch(/^#[0-9A-F]{6}$/)
  })

  it.each(colors)('$hepburn has a hiragana reading', ({ reading }) => {
    expect(reading).toMatch(/^[\u3041-\u309F・ー]+$/)
  })

  it.each(colors)('$hepburn has a URL-safe slug', ({ hepburn }) => {
    expect(hepburn).toMatch(/^[a-z']+(-\d+)?$/)
  })

  it.each(colors)('$hepburn has a kanji name', ({ kanji }) => {
    expect(kanji.trim()).not.toBe('')
  })

  it.each(colors)('$hepburn belongs to a gojūon section', ({ section }) => {
    expect(section).toMatch(/^[あかさたなはまやらわ]行$/)
  })
})

describe('defaultColor', () => {
  it('is part of the colors list', () => {
    expect(colors).toContainEqual(defaultColor)
  })
})

describe('findColorByHepburn', () => {
  it('finds a color by its hepburn slug', () => {
    expect(findColorByHepburn('akaneiro')).toMatchObject({ kanji: '茜色', hex: '#B7282E' })
  })

  it('tells homophones apart', () => {
    expect(findColorByHepburn('karacha')?.kanji).toBe('枯茶')
    expect(findColorByHepburn('karacha-2')?.kanji).toBe('唐茶')
  })

  it('returns undefined for an unknown slug', () => {
    expect(findColorByHepburn('unknown')).toBeUndefined()
  })
})
