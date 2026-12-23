<script setup lang="ts">
import { computed } from 'vue'

import type { Color } from '@/data/colors'

import HexCode from '@/components/hex-code.vue'
import { families, inkFor, romajiOf, traitsOf } from '@/data/color-science'

const {
  colors,
  layer = 1,
  orientation = 'vertical',
  selected,
} = defineProps<{
  colors: readonly Color[]
  /** The layer, counted from 1, that “Put in layer” fills. */
  layer?: number
  /** One row of stripes per family, or horizontal bands stacked (on phones). */
  orientation?: 'horizontal' | 'vertical'
  selected?: string
}>()

const emit = defineEmits<{
  place: [color: Color]
  /** The colour under the pointer or keyboard focus, `null` once it leaves. */
  preview: [color: Color | null]
}>()

const rows = computed(() =>
  orientation === 'horizontal'
    ? [{ colors, family: undefined }]
    : families
        .map((family, index) => ({
          colors: colors.filter(({ hex }) => traitsOf(hex).family === index),
          family,
        }))
        .filter((row) => row.colors.length),
)
</script>

<template>
  <div class="cloth" :class="orientation" @pointerleave="emit('preview', null)">
    <div
      v-for="row in rows"
      :key="row.family?.key ?? 'all'"
      class="row"
      :role="row.family ? 'group' : undefined"
      :aria-label="row.family?.label"
    >
      <span v-if="row.family" class="family" aria-hidden="true">{{ row.family.kanji }}</span>
      <ol>
        <li
          v-for="color in row.colors"
          :key="color.hepburn"
          :class="{ selected: color.hepburn === selected }"
          :style="{ '--color': color.hex, '--ink': inkFor(color.hex) }"
          @focusin="emit('preview', color)"
          @focusout="emit('preview', null)"
          @pointerenter="emit('preview', color)"
        >
          <router-link
            :id="color.hepburn"
            :to="{ name: '/color/[hepburn]', params: { hepburn: color.hepburn } }"
            :aria-label="orientation === 'vertical' ? `${color.kanji} ${color.reading}` : undefined"
            :aria-current="color.hepburn === selected ? 'true' : undefined"
          >
            <template v-if="orientation === 'horizontal'">
              <span class="kanji">{{ color.kanji }}</span>
              <span class="reading">{{ color.reading }}</span>
            </template>
          </router-link>
          <div v-if="orientation === 'horizontal' && color.hepburn === selected" class="details">
            <span class="romaji">{{ romajiOf(color) }}</span>
            <HexCode :key="color.hepburn" class="hex" :hex-code="color.hex" />
            <button type="button" class="add" @click="emit('place', color)">
              Put in layer {{ layer }}
            </button>
          </div>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
ol {
  display: flex;

  margin: 0;
  padding: 0;

  list-style: none;
}

li {
  position: relative;

  background-color: var(--color);
  color: var(--ink);
}

a {
  display: block;
  color: inherit;
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }
}

/*
 * Desktop: one row per family. Nothing moves under the pointer: the hovered or selected
 * stripe is only outlined, and its name shows in the header.
 */
.vertical {
  display: grid;
  grid-auto-rows: minmax(0, 1fr);
  gap: 0.375rem;
  height: 100%;
  padding: 0 1.75rem 1rem 0;

  .row {
    display: flex;
    align-items: stretch;
    min-height: 0;
  }

  .family {
    flex: 0 0 3rem;
    align-self: center;

    font-size: 1.25rem;
    text-align: center;
    color: #5b5750;
  }

  ol {
    flex: 1;
    min-width: 0;
  }

  li {
    flex: 1 1 0;
    min-width: 0;
  }

  a {
    height: 100%;
  }

  li:hover a,
  .selected a {
    box-shadow: inset 0 0 0 2px var(--ink);
  }

  .selected::after {
    content: '';
    position: absolute;
    bottom: 0.5rem;
    left: 50%;

    width: 0.375rem;
    height: 0.375rem;

    transform: translateX(-50%);

    border-radius: 50%;
    background-color: var(--ink);
  }
}

/* Phones: bands stacked like folded cloth, tall enough to tap, the selected one opens up. */
.horizontal {
  ol {
    flex-direction: column;
  }

  a {
    display: flex;
    align-items: baseline;
    gap: 0.75rem;

    min-height: 2.75rem;
    padding: 0.5rem 1rem;
  }

  .kanji {
    font-size: 1.125rem;
    line-height: 1.5;
  }

  .reading {
    font-size: 0.8125rem;
  }

  .selected .kanji {
    font-size: 1.75rem;
    line-height: 1.2;
  }
}

.details {
  display: flex;
  align-items: center;
  gap: 0.5rem;

  padding: 0 1rem 0.875rem;

  .romaji {
    font-size: 0.8125rem;
  }

  /* The copy button starts flush with the names above it. */
  .hex {
    margin: 0;
    padding: 0.125rem 0.5rem;
    font-size: 0.8125rem;
  }
}

.add {
  min-height: 2.75rem;
  margin-left: auto;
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
