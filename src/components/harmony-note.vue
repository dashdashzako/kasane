<script setup lang="ts">
import type { Color } from '@/data/colors'

const { active, layers } = defineProps<{
  /** The layer harmonising starts from, counted from 0. */
  active: number
  layers: readonly (Color | null)[]
}>()
</script>

<template>
  <p v-if="layers[active]">
    Harmonise keeps {{ layers[active]?.kanji }} in layer {{ active + 1 }} and fills the other layers
    with colours close to its hue: one shade darker per layer towards the outside, one shade lighter
    per layer towards the inside.
  </p>
  <p v-else>Harmonise starts from a colour: put one in layer {{ active + 1 }} first.</p>
</template>
