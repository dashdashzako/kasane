<script setup lang="ts">
import { computed } from 'vue'

import type { Robe } from '@/data/historical-layerings'

const { label, robes } = defineProps<{ label: string; robes: readonly Robe[] }>()

/** How much of a robe its lining covers. */
const LINING = 7

/** The outline of a sleeve that comes out by `reach` from under the outer one. */
const outlineOf = (reach: number) => {
  const x = 205 - reach
  const y = 560 + reach * 0.72

  return [
    `M${x + 150} 60 H700 V${y - 70}`,
    `C600 ${y + 6} 460 ${y + 30} ${x + 90} ${y}`,
    `C${x + 20} ${y - 12} ${x} ${y - 70} ${x + 8} ${y - 150}`,
    `C${x + 30} 330 ${x + 70} 190 ${x + 150} 60 Z`,
  ].join(' ')
}

/** Inner robes reach further out, so they are drawn first. */
const shapes = computed(() => {
  const step = Math.min(26, 156 / (robes.length - 1))

  return robes
    .flatMap(({ color, lining }, index) => {
      const reach = index * step

      return lining
        ? [
            { fill: color.hex, path: outlineOf(reach - LINING) },
            { fill: lining.color.hex, path: outlineOf(reach) },
          ]
        : [{ fill: color.hex, path: outlineOf(reach) }]
    })
    .reverse()
})
</script>

<template>
  <svg viewBox="40 40 660 660" preserveAspectRatio="xMaxYMid meet" role="img" :aria-label="label">
    <path v-for="(shape, index) in shapes" :key="index" :d="shape.path" :fill="shape.fill" />
  </svg>
</template>

<style scoped>
svg {
  display: block;
}

path {
  stroke: rgb(0 0 0 / 16%);
  stroke-width: 1;
}
</style>
