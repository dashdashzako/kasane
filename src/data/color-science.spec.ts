import { describe, expect, it } from 'vitest'

import {
  families,
  harmonise,
  HARMONY_STEP,
  hueDistance,
  inkFor,
  LAYER_COUNT,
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

describe('hueDistance', () => {
  it('goes the short way round the colour wheel', () => {
    expect(hueDistance(10, 350)).toBe(20)
    expect(hueDistance(350, 10)).toBe(20)
    expect(hueDistance(90, 270)).toBe(180)
    expect(hueDistance(30, 60)).toBe(30)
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

describe('harmonise', () => {
  const filled = (layers: readonly (Color | null)[]) =>
    layers.filter((layer): layer is Color => !!layer)

  it('keeps the anchor in its layer and fills the three others', () => {
    expect(harmonise(color('kurenai'), colors, 1).map((layer) => layer?.hepburn)).toEqual([
      'kokiiro',
      'kurenai',
      "choushun'iro",
      'sekichikuiro',
    ])
  })

  it.each(['akaneiro', 'aiiro', 'moegi', 'kobicha', 'kihadairo', 'sumi', 'shiro'])(
    'builds four layers around %s, from dark to light, whatever its layer',
    (hepburn) => {
      for (const anchorLayer of [0, 1, 2, 3]) {
        const layers = harmonise(color(hepburn), colors, anchorLayer)
        const lightnesses = filled(layers).map(lightness)

        expect(layers).toHaveLength(LAYER_COUNT)
        expect(layers[anchorLayer]).toBe(color(hepburn))
        expect(new Set(filled(layers)).size).toBe(filled(layers).length)
        expect(lightnesses).toEqual([...lightnesses].sort((a, b) => a - b))
      }
    },
  )

  it('stays within 15° of hue when enough colours are that close', () => {
    const anchor = color('aiiro')

    for (const layer of filled(harmonise(anchor, colors, 0))) {
      expect(hueDistance(traitsOf(layer.hex).hue, traitsOf(anchor.hex).hue)).toBeLessThanOrEqual(15)
    }
  })

  it('looks further round the wheel when few colours share the hue', () => {
    const anchor = color('asamidori')
    const layers = filled(harmonise(anchor, colors, 1))
    const distances = layers.map(({ hex }) =>
      hueDistance(traitsOf(hex).hue, traitsOf(anchor.hex).hue),
    )

    expect(layers).toHaveLength(LAYER_COUNT)
    expect(Math.max(...distances)).toBeGreaterThan(15)
  })

  it('pairs neutrals with neutrals only', () => {
    for (const layer of filled(harmonise(color('sumi'), colors, 2))) {
      expect(familyKey(layer.hex)).toBe('nezumi')
    }
  })

  it('aims for one lightness step between layers', () => {
    const layers = filled(harmonise(color('aiiro'), colors, 1)).map(lightness)
    const gaps = layers.slice(1).map((value, index) => value - (layers[index] as number))

    for (const gap of gaps) {
      expect(gap).toBeGreaterThan(HARMONY_STEP / 2)
      expect(gap).toBeLessThan(HARMONY_STEP * 1.5)
    }
  })

  it('leaves a layer empty rather than put a lighter colour outside', () => {
    expect(harmonise(color('shiro'), colors, 1)).toEqual([
      expect.anything(),
      color('shiro'),
      null,
      null,
    ])
  })

  it('leaves layers empty when nothing else is close', () => {
    const anchor = color('kurenai')

    expect(harmonise(anchor, [anchor], 2)).toEqual([null, null, anchor, null])
  })
})
