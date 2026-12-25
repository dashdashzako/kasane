import { describe, expect, it } from 'vitest'

import { perceivedLightnessOf } from './color-science'
import { type Color, colors, findColorByHepburn } from './colors'
import { LAYER_COUNT, layeringIdeas } from './layering-ideas'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color

const idea = (start: string, key: string, turn = 0) =>
  layeringIdeas(color(start), turn).find((candidate) => candidate.key === key)?.layers ?? []

const lightnesses = (layers: readonly Color[]) => layers.map(({ hex }) => perceivedLightnessOf(hex))

describe('layeringIdeas', () => {
  it('gives six ideas', () => {
    expect(layeringIdeas(color('aiiro')).map(({ key }) => key)).toEqual([
      'dark-outside',
      'usuyou',
      'nioi',
      'neighbours',
      'contrast',
      'quiet',
    ])
  })

  it('wears any colour in four different layers, whatever the idea and the turn', () => {
    for (const start of colors) {
      for (const turn of [0, 1, 2]) {
        for (const { layers } of layeringIdeas(start, turn)) {
          expect(layers).toContain(start)
          expect(new Set(layers.map(({ hepburn }) => hepburn)).size).toBe(LAYER_COUNT)
        }
      }
    }
  }, 60_000)

  it.each(['akaneiro', 'aiiro', 'kihadairo', 'sumi', 'shiro'])(
    'orders the gradations around %s by lightness',
    (start) => {
      const fromDark = lightnesses(idea(start, 'dark-outside'))
      const toDark = lightnesses(idea(start, 'nioi'))

      expect(fromDark).toEqual([...fromDark].sort((a, b) => a - b))
      expect(toDark).toEqual([...toDark].sort((a, b) => b - a))
    },
  )

  it('fades usuyou from the starting colour to white', () => {
    const layers = idea('aiiro', 'usuyou')

    expect(layers[0]).toBe(color('aiiro'))
    expect(layers[3]).toBe(color('shiro'))
  })

  it('gives other shades on the next turn', () => {
    expect(idea('aiiro', 'contrast', 1)).not.toEqual(idea('aiiro', 'contrast'))
  })
})
