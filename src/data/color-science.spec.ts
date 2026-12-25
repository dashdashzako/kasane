import { describe, expect, it } from 'vitest'

import {
  families,
  inkFor,
  perceivedLightnessOf,
  relativeLuminanceOf,
  romajiOf,
  sortForCloth,
  traitsOf,
} from './color-science'
import { type Color, colors, findColorByHepburn } from './colors'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const familyKey = (hex: string) => families[traitsOf(hex).family]?.key
const lightness = ({ hex }: Color) => perceivedLightnessOf(hex)

describe('perceivedLightnessOf', () => {
  it('goes from 0 for black to 1 for white', () => {
    expect(perceivedLightnessOf('#000000')).toBeCloseTo(0)
    expect(perceivedLightnessOf('#FFFFFF')).toBeCloseTo(1)
  })

  it('sees yellow as lighter than blue', () => {
    expect(perceivedLightnessOf('#FFFF00')).toBeGreaterThan(perceivedLightnessOf('#0000FF'))
  })
})

describe('inkFor', () => {
  const contrast = (a: string, b: string) => {
    const [light, dark] = [relativeLuminanceOf(a), relativeLuminanceOf(b)].sort((x, y) => y - x)

    return ((light as number) + 0.05) / ((dark as number) + 0.05)
  }

  it('writes black on light colours and white on dark ones', () => {
    expect(inkFor('#FFFFFF')).toBe('#000000')
    expect(inkFor('#000000')).toBe('#FFFFFF')
  })

  it.each(colors)('gives $hepburn text with at least 4.5:1 contrast', ({ hex }) => {
    expect(contrast(hex, inkFor(hex))).toBeGreaterThanOrEqual(4.5)
  })
})

describe('traitsOf', () => {
  it('reads hue, saturation and lightness', () => {
    expect(traitsOf('#FF0000')).toMatchObject({ hue: 0, lightness: 0.5, saturation: 1 })
    expect(traitsOf('#00FF00').hue).toBe(120)
    expect(traitsOf('#0000FF').hue).toBe(240)
    expect(traitsOf('#808080')).toMatchObject({ hue: 0, saturation: 0 })
  })

  it.each([
    ['kurenai', 'aka'],
    ['akaneiro', 'aka'],
    ['daidaiiro', 'daidai'],
    ['kobicha', 'cha'],
    ['kihadairo', 'ki'],
    ['moegi', 'midori'],
    ['aiiro', 'ao'],
    ['edomurasaki', 'murasaki'],
    ['sumi', 'nezumi'],
    ['shiro', 'nezumi'],
  ])('puts %s with the %s colours', (hepburn, key) => {
    expect(familyKey(color(hepburn).hex)).toBe(key)
  })

  it('tells dull or dark yellows apart as browns', () => {
    expect(familyKey('#C8A000')).toBe('ki')
    expect(familyKey('#8A7000')).toBe('cha')
    expect(familyKey('#B8AE90')).toBe('cha')
  })

  it('puts near-black and near-white colours with the neutrals', () => {
    expect(familyKey('#1A0505')).toBe('nezumi')
    expect(familyKey('#FFF8F8')).toBe('nezumi')
  })
})

describe('romajiOf', () => {
  it('capitalises the slug and drops its homophone suffix', () => {
    expect(romajiOf({ hepburn: 'akaneiro' })).toBe('Akaneiro')
    expect(romajiOf({ hepburn: 'karacha-2' })).toBe('Karacha')
    expect(romajiOf({ hepburn: "entan'iro" })).toBe("Entan'iro")
  })
})

describe('sortForCloth', () => {
  const sorted = sortForCloth(colors)
  const ascending = (values: number[]) => [...values].sort((a, b) => a - b)
  const last = <T>(list: readonly T[]) => list[list.length - 1]

  it('keeps every colour once', () => {
    expect(sorted).toHaveLength(colors.length)
    expect(new Set(sorted)).toEqual(new Set(colors))
  })

  it('groups colours by family, in the order of families', () => {
    const order = sorted.map(({ hex }) => traitsOf(hex).family)

    expect(order).toEqual(ascending(order))
  })

  it('ends with the neutrals, from light to dark', () => {
    const neutrals = sorted.filter(({ hex }) => familyKey(hex) === 'nezumi')
    const lightnesses = neutrals.map(lightness)

    expect(lightnesses).toEqual(ascending(lightnesses).reverse())
    expect(last(sorted)).toBe(last(neutrals))
  })
})
