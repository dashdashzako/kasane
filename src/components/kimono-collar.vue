<script setup lang="ts">
import { computed } from 'vue'

import type { Color } from '@/data/colors'

import { useLayerDrag } from '@/composables/use-layer-drag'
import { inkFor } from '@/data/color-science'
import { LAYER_COUNT } from '@/data/layering-ideas'

const {
  decorative = false,
  depth = 156,
  height = 180,
  layers,
  linings = [],
  open,
  step = 36,
  width = 360,
} = defineProps<{
  /** Hides the drawing from assistive technologies, when text beside it says the same. */
  decorative?: boolean
  /** How far down the V of the outer collar goes. */
  depth?: number
  height?: number
  /** Outer collar first; an empty layer (`null`) lets the next one show through. */
  layers: readonly (Color | null)[]
  /** The lining that peeps out along the edge of each layer, if of another colour. */
  linings?: readonly (Color | null)[]
  /** The layer to mark with a dot, counted from 0. */
  open?: number
  /** Height of each inner collar band, for four layers. More layers share the same room. */
  step?: number
  width?: number
}>()

const emit = defineEmits<{ drop: [index: number]; select: [index: number] }>()

const { allow } = useLayerDrag()

const onDragOver = (event: DragEvent, index: number) => {
  // The small collars of the ideas take no drops.
  if (!decorative) {
    allow(event, index)
  }
}

const bandStep = computed(() => (step * (LAYER_COUNT - 1)) / Math.max(3, layers.length - 1))

/** How much of a layer its lining covers. */
const LINING = 0.2

/**
 * Each inner layer is the same V, shifted up: only a band of it shows inside the outer one,
 * between two edges counted in layers.
 */
const bandOf = (outer: number, inner: number) => {
  const middle = width / 2
  const tip = (layer: number) => depth - layer * bandStep.value
  const half = (layer: number) => (tip(layer) / depth) * middle

  return [
    [middle - half(outer), 0],
    [middle, tip(outer)],
    [middle + half(outer), 0],
    [middle + half(inner), 0],
    [middle, tip(inner)],
    [middle - half(inner), 0],
  ]
    .map((point) => point.join(','))
    .join(' ')
}

const outerBand = computed(() =>
  [
    [0, 0],
    [width / 2, depth],
    [width, 0],
    [width, height],
    [0, height],
  ]
    .map((point) => point.join(','))
    .join(' '),
)

const bands = computed(() =>
  layers.map((color, index) => {
    const lining = color && linings[index]

    return {
      fill: layers.slice(index).find((layer) => layer)?.hex ?? 'transparent',
      lining: lining ? { fill: lining.hex, points: bandOf(index - LINING, index) } : null,
      points: index === 0 ? outerBand.value : bandOf(index - 1, index),
    }
  }),
)

/** A dot at the point of the open band, in the ink that reads best on what shows there. */
const mark = computed(() => {
  if (open === undefined) {
    return null
  }

  const color = layers.slice(open).find((layer) => layer)

  return {
    fill: color ? inkFor(color.hex) : '#2b2b2b',
    y: open === 0 ? (depth + height) / 2 : depth - (open - 0.5) * bandStep.value,
  }
})

const label = computed(() => {
  const filled = layers.flatMap((color) => (color ? [color.kanji] : []))

  return filled.length ? `Kimono collar layering ${filled.join(', ')}` : 'Empty kimono collar'
})
</script>

<template>
  <!-- The bands only answer the pointer: the layer list does the same from the keyboard. -->
  <svg
    class="collar"
    :class="{ divided: layers.length > LAYER_COUNT }"
    :viewBox="`0 0 ${width} ${height}`"
    :role="decorative ? undefined : 'img'"
    :aria-hidden="decorative || undefined"
    :aria-label="decorative ? undefined : label"
  >
    <template v-for="(band, index) in bands" :key="index">
      <polygon
        class="band"
        :points="band.points"
        :fill="band.fill"
        @click="emit('select', index)"
        @dragover="onDragOver($event, index)"
        @drop.prevent="emit('drop', index)"
      />
      <polygon
        v-if="band.lining"
        class="lining"
        :points="band.lining.points"
        :fill="band.lining.fill"
      />
    </template>
    <circle v-if="mark" class="mark" :cx="width / 2" :cy="mark.y" r="3" :fill="mark.fill" />
  </svg>
</template>

<style scoped>
.collar {
  display: block;

  border-radius: 0.375rem;
  background-color: #efe9dc;
}

.band {
  pointer-events: all;

  @media (prefers-reduced-motion: no-preference) {
    transition: fill 0.2s ease;
  }
}

/* Repeated colours would melt into one. */
.divided .band {
  stroke: rgb(0 0 0 / 14%);
  stroke-width: 0.6;
}

.lining,
.mark {
  pointer-events: none;
}
</style>
