import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import { type Color, findColorByHepburn } from '@/data/colors'

import { useLayers } from './use-layers'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const slugs = (list: readonly (Color | null)[]) => list.map((layer) => layer?.hepburn ?? null)

describe('useLayers', () => {
  it('starts with a harmony around kurenai in layer 2', () => {
    const { active, anchor, layers } = useLayers()

    expect(slugs(layers.value)).toEqual(['kokiiro', 'kurenai', "choushun'iro", 'sekichikuiro'])
    expect(anchor.value).toBe(color('kurenai'))
    expect(active.value).toBe(0)
  })

  it('puts a colour in the active layer, then moves to the next empty one', () => {
    const { active, clear, layers, place, select } = useLayers()

    clear()
    select(2)
    place(color('aiiro'))

    expect(slugs(layers.value)).toEqual([null, null, 'aiiro', null])
    expect(active.value).toBe(3)

    place(color('shiro'))

    expect(active.value).toBe(0)
  })

  it('replaces the colour of a full layer and stays on it when no layer is empty', () => {
    const { active, layers, place, select } = useLayers()

    select(1)
    place(color('aiiro'))

    expect(slugs(layers.value)).toEqual(['kokiiro', 'aiiro', "choushun'iro", 'sekichikuiro'])
    expect(active.value).toBe(1)
  })

  it('moves a colour that is already in another layer', () => {
    const { layers, place, select } = useLayers()

    select(3)
    place(color('kurenai'))

    expect(slugs(layers.value)).toEqual(['kokiiro', null, "choushun'iro", 'kurenai'])
  })

  it('empties a layer and clears them all', () => {
    const { active, clear, layers, remove, select } = useLayers()

    remove(1)

    expect(slugs(layers.value)).toEqual(['kokiiro', null, "choushun'iro", 'sekichikuiro'])

    select(2)
    clear()

    expect(slugs(layers.value)).toEqual([null, null, null, null])
    expect(active.value).toBe(0)
  })

  it('harmonises around the active layer, whose colour becomes the anchor', () => {
    const { anchor, clear, harmonise, layers, place, select } = useLayers()

    clear()
    select(1)
    place(color('aiiro'))
    select(1)
    harmonise()

    expect(slugs(layers.value)).toEqual(['kachikaeshi', 'aiiro', 'masuhanairo', 'amairo'])
    expect(anchor.value).toBe(color('aiiro'))
  })

  it('does nothing when asked to harmonise an empty layer', () => {
    const { harmonise, layers, remove, select } = useLayers()

    remove(0)
    select(0)
    harmonise()

    expect(slugs(layers.value)).toEqual([null, 'kurenai', "choushun'iro", 'sekichikuiro'])
  })

  it('keeps the layers between visits and empties those whose colour no longer exists', async () => {
    localStorage.setItem('kasane:layers', JSON.stringify(['aiiro', 'gone', 'shiro']))

    const { active, anchor, layers } = useLayers()
    await nextTick()

    expect(slugs(layers.value)).toEqual(['aiiro', null, 'shiro', null])
    expect(anchor.value).toBeUndefined()
    expect(active.value).toBe(1)
  })
})
