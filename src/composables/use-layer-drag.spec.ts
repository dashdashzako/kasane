import { afterEach, describe, expect, it, vi } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'

import { useLayerDrag } from './use-layer-drag'

const color = findColorByHepburn('aiiro') as Color

const dragEvent = () => {
  const setData = vi.fn()
  const setDragImage = vi.fn()
  const event = Object.assign(new Event('dragover', { cancelable: true }), {
    dataTransfer: { setData, setDragImage },
  }) as unknown as DragEvent

  return { event, setData, setDragImage }
}

describe('useLayerDrag', () => {
  afterEach(() => useLayerDrag().end())

  it('hands over what is dragged, once', () => {
    const { start, take } = useLayerDrag()
    const { event, setData } = dragEvent()

    start(event, { color, kind: 'colour' }, color.hex)

    expect(setData).toHaveBeenCalledWith('text/plain', '#165E83')
    // Another component receives the drop.
    expect(useLayerDrag().take()).toEqual({ color, kind: 'colour' })
    expect(take()).toBeNull()
  })

  it('only accepts drops of colours and layers', () => {
    const { allow, end, start } = useLayerDrag()
    const foreign = dragEvent().event
    const own = dragEvent().event

    allow(foreign, 0)
    start(own, { index: 2, kind: 'layer' })
    allow(own, 0)
    end()

    expect(foreign.defaultPrevented).toBe(false)
    expect(own.defaultPrevented).toBe(true)
  })

  it('knows which layer is under what is dragged', () => {
    const { allow, dragged, leave, over, start, take } = useLayerDrag()
    const onLayer = dragEvent().event

    start(dragEvent().event, { color, kind: 'colour' }, color.hex)
    allow(onLayer, 2)
    // The same event goes up to the element around the layers.
    leave(onLayer)

    expect(over.value).toBe(2)

    leave(dragEvent().event)

    expect(over.value).toBeNull()

    allow(dragEvent().event, 1)
    take()

    expect(dragged.value).toBeNull()
    expect(over.value).toBeNull()
  })

  it('shows a swatch under the pointer, then cleans it up', () => {
    vi.useFakeTimers()

    const { event, setDragImage } = dragEvent()

    useLayerDrag().start(event, { color, kind: 'colour' }, color.hex)

    const ghost = setDragImage.mock.calls[0]?.[0] as HTMLElement

    expect(ghost.style.backgroundColor).toBe('rgb(22, 94, 131)')
    expect(ghost.isConnected).toBe(true)

    vi.runAllTimers()
    vi.useRealTimers()

    expect(ghost.isConnected).toBe(false)
  })
})
