import { shallowRef } from 'vue'

import type { Color } from '@/data/colors'

export type Dragged = { color: Color; kind: 'colour' } | { index: number; kind: 'layer' }

// Shared by the cloth, the collar and the layer list: only one thing is dragged at a time.
const dragged = shallowRef<Dragged | null>(null)

/** Drags a colour of the cloth, or a layer, onto a layer. */
export const useLayerDrag = () => ({
  /** Accepts the drop, unless what is dragged comes from elsewhere. */
  allow: (event: DragEvent) => {
    if (dragged.value) {
      event.preventDefault()
    }
  },
  end: () => {
    dragged.value = null
  },
  start: (event: DragEvent, item: Dragged) => {
    dragged.value = item
    // Firefox only starts a drag that carries data.
    event.dataTransfer?.setData('text/plain', item.kind === 'colour' ? item.color.hex : '')
  },
  /** What was dropped, once. */
  take: () => {
    const item = dragged.value

    dragged.value = null

    return item
  },
})
