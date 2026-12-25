<script setup lang="ts">
import { computed } from 'vue'

import type { Color } from '@/data/colors'

import { useLayerDrag } from '@/composables/use-layer-drag'
import { families, inkFor, traitsOf } from '@/data/color-science'

const {
  colors,
  orientation = 'vertical',
  selected,
  worn = [],
} = defineProps<{
  colors: readonly Color[]
  /** One row of stripes per family, or horizontal bands stacked (on phones). */
  orientation?: 'horizontal' | 'vertical'
  selected?: string
  /** The slugs of the colours in the layers. */
  worn?: readonly string[]
}>()

const emit = defineEmits<{
  place: [color: Color]
  /**
   * The colour under the pointer or keyboard focus, `null` once it leaves. It follows moves
   * rather than entries: after a drop, Chrome enters again the place where the drag began.
   */
  preview: [color: Color | null]
}>()

const { dragged, end, start } = useLayerDrag()

const lifted = computed(() =>
  dragged.value?.kind === 'colour' ? dragged.value.color.hepburn : undefined,
)

/** Colours are links, so a click that opens a tab or a window does only that. */
const onClick = (event: MouseEvent, color: Color) => {
  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    emit('place', color)
  }
}

const labelOf = ({ hepburn, kanji, reading }: Color) =>
  `${kanji} ${reading}${worn.includes(hepburn) ? ', worn' : ''}`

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
          :class="{
            lifted: color.hepburn === lifted,
            selected: color.hepburn === selected,
            worn: worn.includes(color.hepburn),
          }"
          :style="{ '--color': color.hex, '--ink': inkFor(color.hex) }"
          @focusin="emit('preview', color)"
          @focusout="emit('preview', null)"
          @pointermove="emit('preview', color)"
        >
          <router-link
            :id="color.hepburn"
            :to="{ name: '/color/[hepburn]', params: { hepburn: color.hepburn } }"
            :aria-label="orientation === 'vertical' ? labelOf(color) : undefined"
            :aria-current="color.hepburn === selected ? 'true' : undefined"
            :draggable="orientation === 'horizontal' ? false : undefined"
            @click="onClick($event, color)"
            @dragend="end"
            @dragstart="start($event, { color, kind: 'colour' }, color.hex)"
          >
            <template v-if="orientation === 'horizontal'">
              <span class="kanji">{{ color.kanji }}</span>
              <span class="reading">{{ color.reading }}</span>
              <span v-if="worn.includes(color.hepburn)" class="note">worn</span>
            </template>
          </router-link>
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
 * stripe is only outlined, and its name shows in the header. A dot marks the ones
 * worn, which need no outline once picked.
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

  /* Browsers leave a stripe hovered while another one is dragged. */
  &:not(:has(.lifted)) li:hover a,
  .lifted a,
  .selected:not(.worn) a {
    box-shadow: inset 0 0 0 2px var(--ink);
  }

  .worn::after {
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

/* Phones: bands stacked like folded cloth, tall enough to tap. */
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

  .note {
    margin-left: auto;
    font-size: 0.8125rem;
  }

  .selected:not(.worn) a {
    box-shadow: inset 0 0 0 2px var(--ink);
  }
}
</style>
