<script setup lang="ts">
import { computed } from 'vue'

import type { Color } from '@/data/colors'

const {
  depth = 190,
  layers,
  step = 30,
} = defineProps<{
  /** How far down the V of the outer collar goes, in pixels. */
  depth?: number
  /** Outer collar first; an empty layer (`null`) lets the next one show through. */
  layers: readonly (Color | null)[]
  /** Width of each inner collar band, in pixels. */
  step?: number
}>()

const filled = computed(() => layers.flatMap((color, index) => (color ? [{ color, index }] : [])))

const label = computed(() =>
  filled.value.length
    ? `Kimono collar layering ${filled.value.map(({ color }) => color.kanji).join(', ')}`
    : 'Empty kimono collar',
)
</script>

<template>
  <div class="collar" role="img" :aria-label="label" :style="{ '--depth': `${depth}px` }">
    <div
      v-for="{ color, index } in filled"
      :key="index"
      class="layer"
      :style="{
        backgroundColor: color.hex,
        transform: `translateY(${-index * step}px)`,
        zIndex: layers.length - index,
      }"
    />
  </div>
</template>

<style scoped>
.collar {
  position: relative;
  overflow: hidden;

  border-radius: 0.375rem;
  background-color: #efe9dc;
}

/* Each inner layer is the same garment shifted up: its edges show as bands inside the V. */
.layer {
  position: absolute;
  inset: 0 0 calc(-1 * var(--depth)) 0;

  clip-path: polygon(0 0, 50% var(--depth), 100% 0, 100% 100%, 0 100%);

  @media (prefers-reduced-motion: no-preference) {
    transition:
      background-color 0.6s ease,
      transform 0.4s ease;
  }
}
</style>
