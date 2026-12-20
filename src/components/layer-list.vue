<script setup lang="ts">
import type { Color } from '@/data/colors'

import { romajiOf } from '@/data/color-science'

const {
  anchor,
  compact = false,
  layers,
} = defineProps<{
  anchor?: Color
  /** One line per layer, without readings nor remove buttons. */
  compact?: boolean
  layers: readonly Color[]
}>()

const emit = defineEmits<{ remove: [color: Color] }>()
</script>

<template>
  <ol class="layers" :class="{ compact }">
    <li v-for="(color, index) in layers" :key="color.hepburn">
      <span v-if="!compact" class="index">{{ index + 1 }}</span>
      <span class="swatch" :style="{ backgroundColor: color.hex }" />
      <span class="names">
        <span class="kanji">{{ color.kanji }}</span>
        <span class="muted">
          <template v-if="!compact">{{ color.reading }} · {{ romajiOf(color) }} · </template>
          <span class="hex">{{ color.hex }}</span>
          <template v-if="color.hepburn === anchor?.hepburn"> · anchor</template>
        </span>
      </span>
      <button
        v-if="!compact"
        type="button"
        class="remove"
        :aria-label="`Remove ${color.kanji}`"
        @click="emit('remove', color)"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.5" />
        </svg>
      </button>
    </li>
    <li v-if="!layers.length" class="muted empty">
      No layer yet: pick a colour, then “Add layer”.
    </li>
  </ol>
</template>

<style scoped>
.layers {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;

  margin: 0;
  padding: 0;

  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: 0.75rem;

  padding: 0.375rem 0;
  border-bottom: 1px solid #e6e0d3;
}

.compact li {
  gap: 0.5rem;
  padding: 0;
  border: 0;
}

.index {
  width: 1rem;
  font-size: 0.75rem;
}

.swatch {
  flex: 0 0 auto;
  width: 2.25rem;
  height: 2.25rem;

  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 12%);
}

.compact .swatch {
  width: 1.375rem;
  height: 1.375rem;
}

.names {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;

  line-height: 1.35;
}

.compact .names {
  flex-direction: row;
  align-items: baseline;
  gap: 0.5rem;
}

.kanji {
  font-size: 1.25rem;
}

.compact .kanji {
  font-size: 1rem;
}

.muted {
  font-size: 0.75rem;
  color: #5b5750;
}

.hex {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.empty {
  border: 0;
  font-size: 0.875rem;
}

.remove {
  flex: 0 0 auto;
  width: 2.75rem;
  height: 2.75rem;

  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #5b5750;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background-color: #e6e0d3;
    color: #111;
  }
}
</style>
