<script setup lang="ts">
import type { Color } from '@/data/colors'

import VisuallyHidden from '@/components/visually-hidden.vue'
import { romajiOf } from '@/data/color-science'

const {
  active,
  anchor,
  compact = false,
  layers,
} = defineProps<{
  /** The layer that colours go into, counted from 0. */
  active?: number
  anchor?: Color
  /** One line per layer, without readings nor remove buttons. */
  compact?: boolean
  /** Outer collar first; `null` for an empty layer. */
  layers: readonly (Color | null)[]
}>()

const emit = defineEmits<{ remove: [index: number]; select: [index: number] }>()
</script>

<template>
  <ol class="layers" :class="{ compact }">
    <li v-for="(color, index) in layers" :key="index" :class="{ active: index === active }">
      <button
        type="button"
        class="layer"
        :aria-pressed="index === active"
        @click="emit('select', index)"
      >
        <span class="index">
          <VisuallyHidden>{{ `Layer ${index + 1}, ` }}</VisuallyHidden>
          <span aria-hidden="true">{{ index + 1 }}</span>
        </span>
        <span class="swatch" :class="{ empty: !color }" :style="{ backgroundColor: color?.hex }" />
        <span v-if="color" class="names">
          <span class="kanji">{{ color.kanji }}</span>
          <span class="muted">
            <template v-if="!compact">{{ color.reading }} · {{ romajiOf(color) }} · </template>
            <span class="hex">{{ color.hex }}</span>
            <template v-if="color.hepburn === anchor?.hepburn"> · anchor</template>
          </span>
        </span>
        <span v-else class="names muted">Empty</span>
      </button>
      <button
        v-if="color && !compact"
        type="button"
        class="remove"
        :aria-label="`Empty layer ${index + 1}`"
        @click="emit('remove', index)"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.5" />
        </svg>
      </button>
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

  border-radius: 0.5rem;
  box-shadow: inset 0 -1px 0 #e6e0d3;

  &:hover {
    background-color: rgb(0 0 0 / 4%);
  }

  &.active {
    background-color: #efe9dc;
    box-shadow: inset 0 0 0 1.5px #2b2b2b;
  }
}

.compact li {
  box-shadow: none;

  &.active {
    box-shadow: inset 0 0 0 1.5px #2b2b2b;
  }
}

.layer {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;

  padding: 0.375rem 0.5rem;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.compact .layer {
  gap: 0.5rem;
  padding: 0.125rem 0.375rem;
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

  &.empty {
    box-shadow: none;
    outline: 1px dashed #8a8478;
    outline-offset: -1px;
  }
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
