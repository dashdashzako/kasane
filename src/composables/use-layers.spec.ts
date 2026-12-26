import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import { type Color, findColorByHepburn } from '@/data/colors'

import { type Layers, useLayers } from './use-layers'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const slugs = (list: Layers) => list.map((layer) => layer?.hepburn ?? null)
const DEFAULTS = ['kokiiro', 'kurenai', "choushun'iro", 'sekichikuiro']

describe('useLayers', () => {
  it('starts with four reds, kurenai open', () => {
    const { layers, shown, start } = useLayers()

    expect(slugs(layers.value)).toEqual(DEFAULTS)
    expect(shown.value).toMatchObject({ open: 1, trying: null })
    expect(start.value).toBe(color('kurenai'))
  })

  it('puts a colour in the open layer, which stays open', () => {
    const { layers, place, select, shown } = useLayers()

    select(2)
    place(color('aiiro'))

    expect(slugs(layers.value)).toEqual(['kokiiro', 'kurenai', 'aiiro', 'sekichikuiro'])
    expect(shown.value.open).toBe(2)
  })

  it('moves a colour already worn, and shifts the others', () => {
    const { layers, place, select } = useLayers()

    select(3)
    place(color('kokiiro'))

    expect(slugs(layers.value)).toEqual(['kurenai', "choushun'iro", 'sekichikuiro', 'kokiiro'])
  })

  it('tries a colour on without keeping it', () => {
    const { layers, shown, tryColor } = useLayers()

    tryColor(color('aiiro'))

    expect(slugs(shown.value.layers)).toEqual(['kokiiro', 'aiiro', "choushun'iro", 'sekichikuiro'])
    expect(shown.value.trying).toBe('colour')
    expect(slugs(layers.value)).toEqual(DEFAULTS)

    tryColor(color('kurenai'))

    expect(shown.value.trying).toBeNull()

    tryColor(null)

    expect(slugs(shown.value.layers)).toEqual(DEFAULTS)
  })

  it('tries an idea on, then wears it with the starting colour still open', () => {
    const { ideas, layers, shown, start, tryIdea, wear } = useLayers()
    const usuyou = ideas.value.findIndex(({ key }) => key === 'usuyou')
    const expected = slugs(ideas.value[usuyou]?.layers ?? [])

    tryIdea(usuyou)

    expect(shown.value).toMatchObject({ open: 0, trying: 'idea' })
    expect(slugs(shown.value.layers)).toEqual(expected)
    expect(slugs(layers.value)).toEqual(DEFAULTS)

    wear(usuyou)
    tryIdea(usuyou)

    expect(slugs(layers.value)).toEqual(expected)
    expect(shown.value).toMatchObject({ open: 0, trying: null })
    expect(start.value).toBe(color('kurenai'))
  })

  it('gives other shades on demand, and the closest ones again for another layer', () => {
    const { ideas, moreIdeas, select } = useLayers()
    const first = ideas.value

    moreIdeas()

    expect(ideas.value).not.toEqual(first)

    select(1)

    expect(ideas.value).toEqual(first)
  })

  it('has no idea to give for an empty layer', () => {
    const { ideas, remove, start, tryIdea, shown } = useLayers()

    remove(1)
    tryIdea(0)

    expect(start.value).toBeNull()
    expect(ideas.value).toEqual([])
    expect(shown.value.trying).toBeNull()
  })

  it('drops a colour on any layer, and moves a layer by shifting the ones in between', () => {
    const { drop, layers, shown } = useLayers()

    drop({ color: color('aiiro'), kind: 'colour' }, 3)

    expect(slugs(layers.value)).toEqual(['kokiiro', 'kurenai', "choushun'iro", 'aiiro'])

    drop({ index: 3, kind: 'layer' }, 0)

    expect(slugs(layers.value)).toEqual(['aiiro', 'kokiiro', 'kurenai', "choushun'iro"])
    expect(shown.value.open).toBe(0)

    drop({ index: 0, kind: 'layer' }, 2)

    expect(slugs(layers.value)).toEqual(['kokiiro', 'kurenai', 'aiiro', "choushun'iro"])

    drop({ index: 1, kind: 'layer' }, 1)

    expect(slugs(layers.value)).toEqual(['kokiiro', 'kurenai', 'aiiro', "choushun'iro"])

    drop(null, 2)

    expect(shown.value.open).toBe(1)
  })

  it('undoes and redoes changes, but not clicks that change nothing', () => {
    const { canRedo, canUndo, layers, place, redo, remove, undo } = useLayers()

    undo()
    place(color('kurenai'))

    expect(canUndo.value).toBe(false)

    place(color('aiiro'))
    remove(0)
    undo()

    expect(slugs(layers.value)).toEqual(['kokiiro', 'aiiro', "choushun'iro", 'sekichikuiro'])

    undo()

    expect(slugs(layers.value)).toEqual(DEFAULTS)
    expect(canUndo.value).toBe(false)

    redo()

    expect(slugs(layers.value)).toEqual(['kokiiro', 'aiiro', "choushun'iro", 'sekichikuiro'])

    place(color('shiro'))

    expect(canRedo.value).toBe(false)
  })

  it('keeps the layers between visits, and opens the first empty one', async () => {
    localStorage.setItem('kasane:layers', JSON.stringify(['aiiro', 'gone', 'shiro']))

    const { layers, shown } = useLayers()
    await nextTick()

    expect(slugs(layers.value)).toEqual(['aiiro', null, 'shiro', null])
    expect(shown.value.open).toBe(1)
  })

  it('fills an empty layer from another one without shifting the rest', () => {
    const { layers, place, remove } = useLayers()

    remove(0)
    place(color('sekichikuiro'))

    expect(slugs(layers.value)).toEqual(['sekichikuiro', 'kurenai', "choushun'iro", null])
  })

  it('clears the layers, and undoes it', () => {
    const { canClear, clear, layers, shown, undo } = useLayers()

    clear()

    expect(layers.value).toEqual([null, null, null, null])
    expect(shown.value.open).toBe(0)
    expect(canClear.value).toBe(false)

    undo()

    expect(slugs(layers.value)).toEqual(DEFAULTS)
    expect(canClear.value).toBe(true)
  })

  describe('with a historical layering', () => {
    const yamabuki = { id: 'hana-yamabuki', text: 'masasuke' } as const
    const WORN = [...Array<string>(5).fill('anzuiro'), 'tokiwairo']

    it('tries it on, then wears all its layers', () => {
      const { layers, origin, shown, tryLayering, wearLayering } = useLayers()

      tryLayering(yamabuki)

      expect(slugs(shown.value.layers)).toEqual(WORN)
      expect(shown.value).toMatchObject({ open: 0, trying: 'layering' })
      expect(slugs(layers.value)).toEqual(DEFAULTS)
      expect(origin.value).toBeNull()

      wearLayering(yamabuki)

      expect(slugs(layers.value)).toEqual(WORN)
      expect(shown.value.trying).toBeNull()
      expect(origin.value).toMatchObject({ changed: 0, ref: yamabuki })
    })

    it('goes back to four empty layers when cleared, even on the next visit', async () => {
      const { clear, layers, origin, wearLayering } = useLayers()

      wearLayering(yamabuki)
      clear()
      await nextTick()

      expect(layers.value).toEqual([null, null, null, null])
      expect(origin.value).toBeNull()
      expect(useLayers().layers.value).toHaveLength(4)
      expect(useLayers().origin.value).toBeNull()
    })

    it('opens a layer that is still there when another tab shortens the list', async () => {
      const here = useLayers()
      here.wearLayering(yamabuki)
      here.select(5)
      await nextTick()

      const stored = JSON.stringify(['kokiiro', 'kurenai', 'aiiro', 'shiro'])
      localStorage.setItem('kasane:layers', stored)
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'kasane:layers',
          newValue: stored,
          storageArea: localStorage,
        }),
      )
      await nextTick()

      expect(here.shown.value.open).toBe(3)

      here.place(color('moegi'))

      expect(slugs(here.layers.value)).toEqual(['kokiiro', 'kurenai', 'aiiro', 'moegi'])
    })

    it('ignores one that does not exist', () => {
      const { layers, wearLayering } = useLayers()

      wearLayering({ id: 'gone', text: 'masasuke' })

      expect(slugs(layers.value)).toEqual(DEFAULTS)
    })

    it('repeats a colour instead of moving it, and counts the changes', () => {
      const { layers, origin, place, select, wearLayering } = useLayers()

      wearLayering(yamabuki)
      select(1)
      place(color('tokiwairo'))

      expect(slugs(layers.value)).toEqual([WORN[0], 'tokiwairo', ...WORN.slice(2)])
      expect(origin.value?.changed).toBe(1)

      wearLayering(yamabuki)

      expect(origin.value?.changed).toBe(0)
    })

    it("goes back to four layers of one's own with an idea, and undoes it", () => {
      const { layers, origin, undo, wear, wearLayering } = useLayers()

      wearLayering(yamabuki)
      wear(0)

      expect(layers.value).toHaveLength(4)
      expect(origin.value).toBeNull()

      undo()

      expect(slugs(layers.value)).toEqual(WORN)
      expect(origin.value?.ref).toEqual(yamabuki)

      undo()

      expect(slugs(layers.value)).toEqual(DEFAULTS)
      expect(origin.value).toBeNull()
    })

    it('keeps it between visits', async () => {
      useLayers().wearLayering(yamabuki)
      await nextTick()

      const { layers, origin } = useLayers()

      expect(slugs(layers.value)).toEqual(WORN)
      expect(origin.value?.ref).toEqual(yamabuki)
    })
  })
})
