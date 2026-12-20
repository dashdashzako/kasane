import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import { type Color, findColorByHepburn } from '@/data/colors'

import { MAX_LAYERS, useLayers } from './use-layers'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const slugs = (list: readonly Color[]) => list.map(({ hepburn }) => hepburn)

describe('useLayers', () => {
  it('starts with a harmony around kurenai', () => {
    const { anchor, layers } = useLayers()

    expect(slugs(layers.value)).toEqual(['kokiiro', 'kurenai', "choushun'iro", 'sekichikuiro'])
    expect(anchor.value).toBe(color('kurenai'))
  })

  it('adds a colour as the innermost layer, once', () => {
    const { add, clear, layers } = useLayers()

    clear()
    add(color('aiiro'))
    add(color('shiro'))
    add(color('aiiro'))

    expect(slugs(layers.value)).toEqual(['shiro', 'aiiro'])
  })

  it(`keeps ${MAX_LAYERS} layers at most, dropping the outermost`, () => {
    const { add, layers } = useLayers()

    add(color('aiiro'))

    expect(layers.value).toHaveLength(MAX_LAYERS)
    expect(slugs(layers.value)).toEqual(['kurenai', "choushun'iro", 'sekichikuiro', 'aiiro'])
  })

  it('removes a layer and clears them all', () => {
    const { clear, layers, remove } = useLayers()

    remove(color('kurenai'))

    expect(slugs(layers.value)).toEqual(['kokiiro', "choushun'iro", 'sekichikuiro'])

    clear()

    expect(layers.value).toEqual([])
  })

  it('harmonises around the colour added last, which becomes the anchor', () => {
    const { add, anchor, clear, harmonise, layers } = useLayers()

    clear()
    add(color('aiiro'))
    harmonise()

    expect(slugs(layers.value)).toEqual(['kachikaeshi', 'aiiro', 'masuhanairo', 'amairo'])
    expect(anchor.value).toBe(color('aiiro'))
  })

  it('does nothing when asked to harmonise no layer', () => {
    const { clear, harmonise, layers } = useLayers()

    clear()
    harmonise()

    expect(layers.value).toEqual([])
  })

  it('keeps the layers between visits and skips colours that no longer exist', async () => {
    localStorage.setItem('kasane:layers', JSON.stringify(['aiiro', 'gone', 'shiro']))

    const { anchor, layers } = useLayers()
    await nextTick()

    expect(slugs(layers.value)).toEqual(['aiiro', 'shiro'])
    expect(anchor.value).toBeUndefined()
  })
})
