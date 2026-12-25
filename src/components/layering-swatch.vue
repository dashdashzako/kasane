<script setup lang="ts">
import { computed } from 'vue'

import type { Robe } from '@/data/historical-layerings'

const { direction = 'column', robes } = defineProps<{
  /** Robes from top to bottom, or from left to right, the outer one first. */
  direction?: 'column' | 'row'
  robes: readonly Robe[]
}>()

const stripes = computed(() =>
  robes.flatMap(({ color, lining }) =>
    lining
      ? [
          { grow: 4, hex: color.hex },
          { grow: 1, hex: lining.color.hex },
        ]
      : [{ grow: 5, hex: color.hex }],
  ),
)
</script>

<template>
  <span class="swatch" :class="direction">
    <span
      v-for="(stripe, index) in stripes"
      :key="index"
      :style="{ backgroundColor: stripe.hex, flexGrow: stripe.grow }"
    />
  </span>
</template>

<style scoped>
.swatch {
  display: flex;
  overflow: hidden;

  border-radius: 0.25rem;
}

.swatch > span {
  flex-basis: 0;
}

.column {
  flex-direction: column;

  > span {
    box-shadow: inset 0 -1px 0 rgb(0 0 0 / 10%);
  }
}

.row > span {
  box-shadow: inset -1px 0 0 rgb(0 0 0 / 10%);
}
</style>
