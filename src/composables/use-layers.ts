import { useLocalStorage } from '@vueuse/core'
import { computed, ref } from 'vue'

import { harmonise, LAYER_COUNT } from '@/data/color-science'
import { type Color, colors, findColorByHepburn } from '@/data/colors'

const DEFAULT_ANCHOR = 'kurenai'
const DEFAULT_ANCHOR_LAYER = 1

const defaultLayers = () => {
  const anchor = findColorByHepburn(DEFAULT_ANCHOR)

  return anchor
    ? harmonise(anchor, colors, DEFAULT_ANCHOR_LAYER).map((color) => color?.hepburn ?? null)
    : []
}

/**
 * The four layers of the collar, outer collar first, kept between visits. An empty layer
 * is `null`. Colours go into the active layer, which the user picks.
 */
export const useLayers = () => {
  const stored = useLocalStorage<(null | string)[]>('kasane:layers', defaultLayers)
  const anchorSlug = useLocalStorage<null | string>('kasane:anchor', DEFAULT_ANCHOR)

  const layers = computed<(Color | null)[]>(() =>
    Array.from({ length: LAYER_COUNT }, (_, index) => {
      const hepburn = stored.value[index]

      return (hepburn && findColorByHepburn(hepburn)) || null
    }),
  )
  const anchor = computed(
    () => layers.value.find((color) => color?.hepburn === anchorSlug.value) ?? undefined,
  )

  const firstEmpty = () => layers.value.findIndex((color) => !color)
  const active = ref(Math.max(firstEmpty(), 0))

  const write = (next: (Color | null)[]) => {
    stored.value = next.map((color) => color?.hepburn ?? null)
  }

  const select = (index: number) => {
    active.value = index
  }

  /** Puts a colour in the active layer, then moves on to the next empty layer, if any. */
  const place = (color: Color) => {
    const next = layers.value.map((layer) => (layer?.hepburn === color.hepburn ? null : layer))

    next[active.value] = color
    write(next)

    const after = [...next.slice(active.value + 1), ...next.slice(0, active.value)]
    const offset = after.findIndex((layer) => !layer)

    if (offset >= 0) {
      active.value = (active.value + 1 + offset) % LAYER_COUNT
    }
  }

  const remove = (index: number) => {
    const next = [...layers.value]

    next[index] = null
    write(next)
  }

  const clear = () => {
    write([])
    active.value = 0
  }

  /** Keeps the colour of the active layer, which becomes the anchor, and fills the others. */
  const harmoniseActive = () => {
    const color = layers.value[active.value]

    if (!color) {
      return
    }

    write(harmonise(color, colors, active.value))
    anchorSlug.value = color.hepburn
  }

  return { active, anchor, clear, harmonise: harmoniseActive, layers, place, remove, select }
}
