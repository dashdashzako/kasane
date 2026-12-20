<script setup lang="ts">
import type { Color } from '@/data/colors'

import HexCode from '@/components/hex-code.vue'
import { romajiOf } from '@/data/color-science'

const {
  colors,
  orientation = 'vertical',
  selected,
} = defineProps<{
  colors: readonly Color[]
  /** Vertical stripes side by side, or horizontal bands stacked (on phones). */
  orientation?: 'horizontal' | 'vertical'
  selected?: string
}>()

const emit = defineEmits<{ add: [color: Color] }>()
</script>

<template>
  <ol class="cloth" :class="orientation">
    <li
      v-for="color in colors"
      :key="color.hepburn"
      :class="{ selected: color.hepburn === selected }"
      :style="{ '--color': color.hex }"
    >
      <router-link
        :id="color.hepburn"
        :to="{ name: '/color/[hepburn]', params: { hepburn: color.hepburn } }"
        :aria-label="`${color.kanji} ${color.reading}`"
        :aria-current="color.hepburn === selected ? 'true' : undefined"
      >
        <span v-if="orientation === 'vertical'" class="label" aria-hidden="true">
          {{ color.kanji }}
        </span>
      </router-link>
      <div v-if="orientation === 'horizontal' && color.hepburn === selected" class="details">
        <span class="kanji">{{ color.kanji }}</span>
        <span class="names">
          {{ color.reading }} · {{ romajiOf(color) }}
          <HexCode :key="color.hepburn" class="hex" :hex-code="color.hex" />
        </span>
        <button type="button" class="add" @click="emit('add', color)">Add layer</button>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.cloth {
  display: flex;

  margin: 0;
  padding: 0;

  list-style: none;
}

li {
  --ink: oklch(from var(--color) calc((0.6 - l) * infinity) 0 0);

  position: relative;

  background-color: var(--color);
  color: var(--ink);
}

a {
  display: block;
  color: inherit;

  &:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }
}

/* Desktop: stripes widen under the pointer and reveal their name. */
.vertical {
  height: 100%;
  flex-direction: row;

  li {
    flex: 1 1 0;
    min-width: 0;

    @media (prefers-reduced-motion: no-preference) {
      transition: flex-grow 0.25s ease;
    }

    &:hover,
    &:focus-within,
    &.selected {
      flex-grow: 14;
      z-index: 1;
    }
  }

  a {
    height: 100%;
  }

  .label {
    position: absolute;
    bottom: 1.25rem;
    left: 50%;

    transform: translateX(-50%);

    writing-mode: vertical-rl;
    font-size: 0.95rem;
    letter-spacing: 0.15em;
    white-space: nowrap;

    opacity: 0;

    @media (prefers-reduced-motion: no-preference) {
      transition: opacity 0.2s ease;
    }
  }

  li:hover .label,
  li:focus-within .label,
  .selected .label {
    opacity: 1;
  }

  .selected::after {
    content: '';
    position: absolute;
    top: 0.75rem;
    left: 50%;

    width: 0.375rem;
    height: 0.375rem;

    transform: translateX(-50%);

    border-radius: 50%;
    background-color: var(--ink);
  }
}

/* Phones: bands stacked like folded cloth, the selected one opens up. */
.horizontal {
  flex-direction: column;

  a {
    height: 0.875rem;
  }

  .selected a {
    height: 1.25rem;
  }
}

.details {
  display: flex;
  align-items: center;
  gap: 0.75rem;

  padding: 0 1rem 0.875rem;

  .kanji {
    font-size: 1.75rem;
    line-height: 1;
  }

  .names {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;

    font-size: 0.8125rem;
    line-height: 1.4;
  }

  /* The copy button starts flush with the names above it, and clears their last line. */
  .hex {
    margin: 0.25rem 0 0;
    padding: 0.125rem 0.5rem;
    font-size: 0.8125rem;
  }
}

.add {
  min-height: 2.75rem;
  padding: 0 1rem;

  border: 1px solid currentColor;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.875rem;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background-color: oklch(from var(--ink) l c h / 15%);
  }
}
</style>
