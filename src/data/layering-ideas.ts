import type { Color } from './colors'

import { type OkLab, oklabOf } from './color-science'
import { colors } from './colors'

export const LAYER_COUNT = 4

type Lch = { chroma: number; hue: number; lightness: number }

type Plan = {
  aims: OkLab[]
  place: number
}

type Recipe = {
  key: string
  label: string
  plan: (start: Lch) => Plan
  rule: string
  sort?: 'dark-first' | 'light-first'
}

export type LayeringIdea = Pick<Recipe, 'key' | 'label' | 'rule'> & {
  layers: Color[]
}

const LAYERS = Array.from({ length: LAYER_COUNT }, (_, index) => index)

const STEP = 0.13

const radians = (degrees: number) => (degrees * Math.PI) / 180

const aim = (lightness: number, chroma: number, hue: number): OkLab => [
  Math.min(1, Math.max(0.2, lightness)),
  chroma * Math.cos(hue),
  chroma * Math.sin(hue),
]

const lchOf = (hex: string): Lch => {
  const [lightness, a, b] = oklabOf(hex)

  return { chroma: Math.hypot(a, b), hue: Math.atan2(b, a), lightness }
}

const rankOf = (lightness: number) => [0.42, 0.58, 0.75].filter((edge) => lightness >= edge).length

const recipes: Recipe[] = [
  {
    key: 'dark-outside',
    label: 'Dark outside',
    rule: 'One hue, dark to light',
    sort: 'dark-first',
    plan: ({ chroma, hue, lightness }) => {
      const place = rankOf(lightness)

      return {
        aims: LAYERS.map((index) =>
          aim(lightness + (index - place) * STEP, chroma * (index > place ? 0.8 : 1), hue),
        ),
        place,
      }
    },
  },
  {
    key: 'usuyou',
    label: 'Usuyou 薄様',
    rule: 'Fades to white',
    sort: 'dark-first',
    plan: ({ chroma, hue, lightness }) => ({
      aims: [
        aim(lightness, chroma, hue),
        aim(lightness + (1 - lightness) * 0.4, chroma * 0.65, hue),
        aim(lightness + (1 - lightness) * 0.75, chroma * 0.3, hue),
        aim(1, 0, hue),
      ],
      place: 0,
    }),
  },
  {
    key: 'nioi',
    label: 'Nioi 匂',
    rule: 'One hue, light to dark',
    sort: 'light-first',
    plan: ({ chroma, hue, lightness }) => {
      const place = LAYER_COUNT - 1 - rankOf(lightness)

      return {
        aims: LAYERS.map((index) => aim(lightness + (place - index) * STEP, chroma, hue)),
        place,
      }
    },
  },
  {
    key: 'neighbours',
    label: 'Neighbours',
    rule: 'Hues drift apart',
    plan: ({ chroma, hue, lightness }) => {
      const vivid = Math.max(chroma, 0.08)

      return {
        aims: [
          aim(lightness - 0.1, vivid, hue - radians(45)),
          aim(lightness, vivid, hue),
          aim(lightness + 0.1, vivid, hue + radians(45)),
          aim(lightness + 0.2, vivid * 0.8, hue + radians(90)),
        ],
        place: 1,
      }
    },
  },
  {
    key: 'contrast',
    label: 'Contrast',
    rule: 'One opposite hue',
    plan: ({ chroma, hue, lightness }) => ({
      aims: [
        aim(lightness - 0.16, chroma, hue),
        aim(lightness, chroma, hue),
        aim(Math.max(lightness, 0.6), Math.max(chroma, 0.1), hue + radians(180)),
        aim(0.93, 0.02, hue),
      ],
      place: 1,
    }),
  },
  {
    key: 'quiet',
    label: 'Quiet',
    rule: 'Greys around it',
    plan: ({ hue, lightness }) => ({
      aims: [
        aim(0.36, 0.01, hue),
        aim(lightness, 0, hue),
        aim(0.76, 0.012, hue),
        aim(0.96, 0, hue),
      ],
      place: 1,
    }),
  },
]

const palette = colors.map((color) => ({ color, lab: oklabOf(color.hex) }))

const distance = (a: OkLab, b: OkLab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

const layersOf = ({ plan, sort }: Recipe, start: Color, turn: number) => {
  const { aims, place } = plan(lchOf(start.hex))
  const taken = new Set([start.hepburn])

  const layers = aims.map((target, index) => {
    if (index === place) {
      return { color: start, lab: oklabOf(start.hex) }
    }

    const rank = turn === 0 ? 0 : (turn * 2 + index) % 6
    const match = palette
      .filter(({ color }) => !taken.has(color.hepburn))
      .sort((a, b) => distance(a.lab, target) - distance(b.lab, target))[rank]!

    taken.add(match.color.hepburn)

    return match
  })

  if (sort) {
    const sign = sort === 'dark-first' ? 1 : -1

    layers.sort((a, b) => sign * (a.lab[0] - b.lab[0]))
  }

  return layers.map(({ color }) => color)
}

export const layeringIdeas = (start: Color, turn = 0): LayeringIdea[] =>
  recipes.map((recipe) => ({
    key: recipe.key,
    label: recipe.label,
    layers: layersOf(recipe, start, turn),
    rule: recipe.rule,
  }))
