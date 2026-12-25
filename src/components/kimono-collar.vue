<script setup lang="ts">
import { computed } from 'vue'

import type { Color } from '@/data/colors'

import { useLayerDrag } from '@/composables/use-layer-drag'
import { inkFor } from '@/data/color-science'

const {
  decorative = false,
  depth = 156,
  height = 180,
  layers,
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
  /** The layer to mark with a dot, counted from 0. */
  open?: number
  /** Height of each inner collar band. */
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

/** Each inner layer is the same V, shifted up: only a band of it shows inside the outer one. */
const bandOf = (index: number) => {
  const middle = width / 2
  const tip = (layer: number) => depth - layer * step
  const half = (layer: number) => (tip(layer) / depth) * middle

  const points =
    index === 0
      ? [
          [0, 0],
          [middle, tip(0)],
          [width, 0],
          [width, height],
          [0, height],
        ]
      : [
          [middle - half(index - 1), 0],
          [middle, tip(index - 1)],
          [middle + half(index - 1), 0],
          [middle + half(index), 0],
          [middle, tip(index)],
          [middle - half(index), 0],
        ]

  return points.map((point) => point.join(',')).join(' ')
}

const bands = computed(() =>
  layers.map((_, index) => ({
    fill: layers.slice(index).find((color) => color)?.hex ?? 'transparent',
    points: bandOf(index),
  })),
)

/** A dot at the point of the open band, in the ink that reads best on what shows there. */
const mark = computed(() => {
  if (open === undefined) {
    return null
  }

  const color = layers.slice(open).find((layer) => layer)

  return {
    fill: color ? inkFor(color.hex) : '#2b2b2b',
    y: open === 0 ? (depth + height) / 2 : depth - (open - 0.5) * step,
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
    :viewBox="`0 0 ${width} ${height}`"
    :role="decorative ? undefined : 'img'"
    :aria-hidden="decorative || undefined"
    :aria-label="decorative ? undefined : label"
  >
    <polygon
      v-for="(band, index) in bands"
      :key="index"
      class="band"
      :points="band.points"
      :fill="band.fill"
      @click="emit('select', index)"
      @dragover="onDragOver($event, index)"
      @drop.prevent="emit('drop', index)"
    />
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

.mark {
  pointer-events: none;
}
</style>
