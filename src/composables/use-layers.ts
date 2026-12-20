import { useLocalStorage } from '@vueuse/core'
import { computed } from 'vue'

import { harmonise } from '@/data/color-science'
import { type Color, colors, findColorByHepburn } from '@/data/colors'

/** A kimono collar shows four layers at most: adding a fifth drops the oldest. */
export const MAX_LAYERS = 4

const DEFAULT_ANCHOR = 'kurenai'

const defaultLayers = () => {
  const anchor = findColorByHepburn(DEFAULT_ANCHOR)

  return anchor ? harmonise(anchor, colors).map(({ hepburn }) => hepburn) : []
}

/** The colours being layered, outer collar first, kept between visits. */
export const useLayers = () => {
  const stored = useLocalStorage<string[]>('kasane:layers', defaultLayers)
  const anchorSlug = useLocalStorage<null | string>('kasane:anchor', DEFAULT_ANCHOR)

  const layers = computed<Color[]>(() =>
    stored.value.map(findColorByHepburn).filter((color): color is Color => !!color),
  )
  const anchor = computed(() => layers.value.find(({ hepburn }) => hepburn === anchorSlug.value))

  const add = (color: Color) => {
    stored.value = [
      ...stored.value.filter((hepburn) => hepburn !== color.hepburn),
      color.hepburn,
    ].slice(-MAX_LAYERS)
  }

  const remove = (color: Color) => {
    stored.value = stored.value.filter((hepburn) => hepburn !== color.hepburn)
  }

  const clear = () => {
    stored.value = []
  }

  /** Rebuilds the layers around the colour added last, which becomes the anchor. */
  const harmoniseLast = () => {
    const last = layers.value[layers.value.length - 1]

    if (!last) {
      return
    }

    stored.value = harmonise(last, colors).map(({ hepburn }) => hepburn)
    anchorSlug.value = last.hepburn
  }

  return { add, anchor, clear, harmonise: harmoniseLast, layers, remove }
}
