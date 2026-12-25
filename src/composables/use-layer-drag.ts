import { readonly, ref, shallowReadonly, shallowRef } from 'vue'

import type { Color } from '@/data/colors'

export type Dragged = { color: Color; kind: 'colour' } | { index: number; kind: 'layer' }

const GHOST_SIZE = 44

// Shared by the cloth, the collar and the layer list: only one thing is dragged at a time.
const dragged = shallowRef<Dragged | null>(null)
const over = ref<null | number>(null)

const end = () => {
  dragged.value = null
  over.value = null
}

/** A round swatch under the pointer, where browsers would show the link or the whole row. */
const showGhost = (dataTransfer: DataTransfer, hex: string | undefined) => {
  const ghost = document.createElement('div')

  Object.assign(ghost.style, {
    backgroundColor: hex ?? '#efe9dc',
    border: '3px solid #faf7f0',
    borderRadius: '50%',
    height: `${GHOST_SIZE}px`,
    left: '0',
    position: 'fixed',
    top: `-${GHOST_SIZE * 2}px`,
    width: `${GHOST_SIZE}px`,
  })
  document.body.append(ghost)
  dataTransfer.setDragImage(ghost, GHOST_SIZE / 2, GHOST_SIZE / 2)
  // The browser takes its picture of the swatch once this event is over.
  setTimeout(() => ghost.remove())
}

/** Drags a colour of the cloth, or a layer, onto a layer. */
export const useLayerDrag = () => ({
  /** Accepts a drop on this layer, unless what is dragged comes from elsewhere. */
  allow: (event: DragEvent, index: number) => {
    if (dragged.value) {
      event.preventDefault()
      over.value = index
    }
  },
  dragged: shallowReadonly(dragged),
  end,
  /**
   * For an element around all the layers: forgets the layer once the pointer is over none.
   * Unlike `dragleave`, this does not flicker between the children of a layer.
   */
  leave: (event: DragEvent) => {
    if (!event.defaultPrevented) {
      over.value = null
    }
  },
  /** The layer under what is dragged, counted from 0. */
  over: readonly(over),
  start: (event: DragEvent, item: Dragged, hex?: string) => {
    dragged.value = item
    over.value = null

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = item.kind === 'colour' ? 'copy' : 'move'
      // Firefox only starts a drag that carries data.
      event.dataTransfer.setData('text/plain', hex ?? '')
      showGhost(event.dataTransfer, hex)
    }
  },
  /** What was dropped, once. */
  take: () => {
    const item = dragged.value

    end()

    return item
  },
})
