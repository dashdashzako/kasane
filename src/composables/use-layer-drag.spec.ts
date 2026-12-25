import { describe, expect, it, vi } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'

import { useLayerDrag } from './use-layer-drag'

const color = findColorByHepburn('aiiro') as Color

const dragEvent = () => {
  const setData = vi.fn()
  const event = Object.assign(new Event('dragover', { cancelable: true }), {
    dataTransfer: { setData },
  }) as unknown as DragEvent

  return { event, setData }
}

describe('useLayerDrag', () => {
  it('hands over what is dragged, once', () => {
    const { start, take } = useLayerDrag()
    const { event, setData } = dragEvent()

    start(event, { color, kind: 'colour' })

    expect(setData).toHaveBeenCalledWith('text/plain', '#165E83')
    // Another component receives the drop.
    expect(useLayerDrag().take()).toEqual({ color, kind: 'colour' })
    expect(take()).toBeNull()
  })

  it('only accepts drops of colours and layers', () => {
    const { allow, end, start } = useLayerDrag()
    const foreign = dragEvent().event
    const own = dragEvent().event

    allow(foreign)
    start(own, { index: 2, kind: 'layer' })
    allow(own)
    end()

    expect(foreign.defaultPrevented).toBe(false)
    expect(own.defaultPrevented).toBe(true)
  })
})
