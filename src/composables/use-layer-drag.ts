import { readonly, ref, shallowReadonly, shallowRef } from 'vue'

import type { Color } from '@/data/colors'

export type Dragged = { color: Color; kind: 'colour' } | { index: number; kind: 'layer' }

const GHOST_SIZE = 44

const dragged = shallowRef<Dragged | null>(null)
const over = ref<null | number>(null)

const end = () => {
  dragged.value = null
  over.value = null
}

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
  setTimeout(() => ghost.remove())
}

export const useLayerDrag = () => ({
  allow: (event: DragEvent, index: number) => {
    if (dragged.value) {
      event.preventDefault()
      over.value = index
    }
  },
  dragged: shallowReadonly(dragged),
  end,
  leave: (event: DragEvent) => {
    if (!event.defaultPrevented) {
      over.value = null
    }
  },
  over: readonly(over),
  start: (event: DragEvent, item: Dragged, hex?: string) => {
    dragged.value = item
    over.value = null

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = item.kind === 'colour' ? 'copy' : 'move'
      event.dataTransfer.setData('text/plain', hex ?? '')
      showGhost(event.dataTransfer, hex)
    }
  },
  take: () => {
    const item = dragged.value

    end()

    return item
  },
})
