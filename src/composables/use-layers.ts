import { useLocalStorage } from '@vueuse/core'
import { computed, ref, shallowRef } from 'vue'

import { type Dragged, useLayerDrag } from '@/composables/use-layer-drag'
import { type Color, findColorByHepburn } from '@/data/colors'
import { LAYER_COUNT, layeringIdeas } from '@/data/layering-ideas'

export type Layers = readonly (Color | null)[]

/** What is only being tried on: a colour in the open layer (or held over it), or a whole idea. */
export type Trying = 'colour' | 'idea' | null

type Step = { layers: Layers; open: number }

const DEFAULT_LAYERS = ['kokiiro', 'kurenai', "choushun'iro", 'sekichikuiro']
const DEFAULT_OPEN = 1
const HISTORY_LENGTH = 50

const same = (a: Layers, b: Layers) =>
  a.every((color, index) => color?.hepburn === b[index]?.hepburn)

/**
 * The four layers of the collar, outer collar first, kept between visits. An empty layer is
 * `null`. One layer is open: colours are tried on it, then kept, and ideas start from its
 * colour.
 */
export const useLayers = () => {
  const stored = useLocalStorage<(null | string)[]>('kasane:layers', () => [...DEFAULT_LAYERS])

  const layers = computed<Layers>(() =>
    Array.from({ length: LAYER_COUNT }, (_, index) => {
      const hepburn = stored.value[index]

      return (hepburn && findColorByHepburn(hepburn)) || null
    }),
  )

  const firstEmpty = layers.value.findIndex((color) => !color)
  const open = ref(firstEmpty < 0 ? DEFAULT_OPEN : firstEmpty)

  const past = shallowRef<Step[]>([])
  const future = shallowRef<Step[]>([])

  const turn = ref(0)
  const start = computed(() => layers.value[open.value] ?? null)
  const ideas = computed(() => (start.value ? layeringIdeas(start.value, turn.value) : []))

  const { dragged, over } = useLayerDrag()

  const triedColor = shallowRef<Color | null>(null)
  const triedIdea = ref<null | number>(null)

  const show = (step: Step) => {
    stored.value = step.layers.map((color) => color?.hepburn ?? null)
    open.value = step.open
    triedColor.value = null
    triedIdea.value = null
  }

  const current = (): Step => ({ layers: layers.value, open: open.value })

  const commit = (step: Step) => {
    if (!same(step.layers, layers.value)) {
      past.value = [...past.value, current()].slice(-HISTORY_LENGTH)
      future.value = []
    }

    show(step)
  }

  const travel = (from: typeof past, to: typeof past) => {
    const step = from.value[from.value.length - 1]

    if (step) {
      from.value = from.value.slice(0, -1)
      to.value = [...to.value, current()]
      show(step)
    }
  }

  /**
   * Moves a layer to another place, and shifts the ones in between to make room. An empty
   * place has room already, so only the moved layer leaves its own.
   */
  const moved = (from: number, to: number) => {
    const next = [...layers.value]
    const [layer = null] = next.splice(from, 1, null)

    if (next[to]) {
      next.splice(from, 1)
      next.splice(to, 0, layer)
    } else {
      next[to] = layer
    }

    return next
  }

  /** A colour already worn moves from its layer; a new one replaces the colour there. */
  const withColor = (color: Color, index: number) => {
    const from = layers.value.findIndex((layer) => layer?.hepburn === color.hepburn)

    return from < 0
      ? layers.value.map((layer, place) => (place === index ? color : layer))
      : moved(from, index)
  }

  const stepOf = (idea: number): Step => {
    const next = ideas.value[idea]?.layers ?? layers.value

    // The open layer follows its colour, which an idea may wear further out or further in.
    return { layers: next, open: next.findIndex((color) => color === start.value) }
  }

  const stepOfDrop = (item: Dragged, index: number): Step => ({
    layers: item.kind === 'colour' ? withColor(item.color, index) : moved(item.index, index),
    open: index,
  })

  /** What the collar shows: the layers, or what is being tried on. */
  const shown = computed<Step & { trying: Trying }>(() => {
    // While something is dragged, only the layer under it changes, to what a drop would give.
    if (dragged.value) {
      const step = over.value === null ? current() : stepOfDrop(dragged.value, over.value)

      return { ...step, trying: same(step.layers, layers.value) ? null : 'colour' }
    }

    if (triedColor.value && triedColor.value.hepburn !== start.value?.hepburn) {
      return {
        layers: withColor(triedColor.value, open.value),
        open: open.value,
        trying: 'colour',
      }
    }

    if (triedIdea.value !== null && start.value) {
      const step = stepOf(triedIdea.value)

      if (!same(step.layers, layers.value)) {
        return { ...step, trying: 'idea' }
      }
    }

    return { ...current(), trying: null }
  })

  const select = (index: number) => {
    open.value = index
    turn.value = 0
  }

  const place = (color: Color, index = open.value) => {
    commit({ layers: withColor(color, index), open: index })
    turn.value = 0
  }

  const drop = (item: Dragged | null, index: number) => {
    if (item) {
      commit(stepOfDrop(item, index))
      turn.value = 0
    }
  }

  const remove = (index: number) => {
    commit({
      layers: layers.value.map((color, layer) => (layer === index ? null : color)),
      open: index,
    })
  }

  return {
    canRedo: computed(() => future.value.length > 0),
    canUndo: computed(() => past.value.length > 0),
    drop,
    ideas,
    layers,
    moreIdeas: () => {
      turn.value += 1
    },
    place,
    redo: () => travel(future, past),
    remove,
    select,
    shown,
    start,
    tryColor: (color: Color | null) => {
      triedColor.value = color
    },
    tryIdea: (idea: null | number) => {
      triedIdea.value = idea
    },
    undo: () => travel(past, future),
    wear: (idea: number) => commit(stepOf(idea)),
  }
}
