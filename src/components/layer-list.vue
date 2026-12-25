<script setup lang="ts">
import type { Layers, Trying } from '@/composables/use-layers'

import HexCode from '@/components/hex-code.vue'
import VisuallyHidden from '@/components/visually-hidden.vue'
import { useLayerDrag } from '@/composables/use-layer-drag'
import { inkFor, romajiOf } from '@/data/color-science'

const {
  compact = false,
  layers,
  open,
  trying = null,
} = defineProps<{
  /** Smaller rows without romaji, dragging nor remove buttons, for phones. */
  compact?: boolean
  /** Outer collar first; `null` for an empty layer. */
  layers: Layers
  /** The layer that colours go into, counted from 0. */
  open: number
  trying?: Trying
}>()

const emit = defineEmits<{
  drop: [index: number]
  remove: [index: number]
  select: [index: number]
}>()

const { allow, dragged, end, over, start } = useLayerDrag()

/** The row a dragged layer comes from, until it is held over a layer: rows then show the result. */
const isLifted = (index: number) =>
  dragged.value?.kind === 'layer' && dragged.value.index === index && over.value === null

const noteOf = (index: number) => {
  if (trying === 'idea' || (trying === 'colour' && index === open)) {
    return 'trying'
  }

  return index === 0 ? 'outside' : index === layers.length - 1 ? 'inside' : null
}
</script>

<template>
  <ol class="layers" :class="{ compact, receiving: !compact && dragged }">
    <li
      v-for="(color, index) in layers"
      :key="index"
      :class="{ lifted: isLifted(index), open: index === open, over: index === over }"
      :draggable="!compact"
      @dragend="end"
      @dragover="!compact && allow($event, index)"
      @dragstart="start($event, { index, kind: 'layer' }, color?.hex)"
      @drop.prevent="emit('drop', index)"
    >
      <button
        type="button"
        class="layer"
        :aria-pressed="index === open"
        @click="emit('select', index)"
      >
        <VisuallyHidden>{{ `Layer ${index + 1}, ` }}</VisuallyHidden>
        <svg v-if="!compact" class="grip" viewBox="0 0 12 20" aria-hidden="true">
          <path d="M3 4h.01M9 4h.01M3 10h.01M9 10h.01M3 16h.01M9 16h.01" />
        </svg>
        <span
          class="swatch"
          :class="{ empty: !color }"
          :style="{ backgroundColor: color?.hex, color: color ? inkFor(color.hex) : undefined }"
        />
        <span class="names">
          <span v-if="color" class="kanji">{{ color.kanji }}</span>
          <span v-else class="muted">Empty</span>
          <span v-if="!compact" class="muted">
            {{ [color && romajiOf(color), noteOf(index)].filter(Boolean).join(' · ') }}
          </span>
        </span>
      </button>
      <HexCode
        v-if="color"
        :key="color.hex"
        class="hex"
        :hex-code="color.hex"
        :style="{ '--color': '#faf7f0' }"
      />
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
  gap: 0.125rem;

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

  &.open {
    background-color: #efe9dc;
    box-shadow: none;
  }
}

/* While something is dragged, every row shows that it takes drops. */
.receiving li {
  outline: 1px dashed #b5ad9e;
  outline-offset: -1px;

  &.over {
    outline: 1.5px solid #8a8478;
  }

  &.lifted {
    opacity: 0.45;
  }
}

.layer {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  min-height: 3rem;

  padding: 0.125rem 0 0.125rem 0.625rem;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.layer:focus-visible {
  outline-offset: -2px;
}

.compact .layer {
  gap: 0.5rem;
  min-height: 2.75rem;
  padding-left: 0.5rem;
}

.grip {
  flex: none;
  width: 0.75rem;
  height: 1.25rem;

  fill: none;
  stroke: #8a8478;
  stroke-width: 2.4;
  stroke-linecap: round;
  cursor: grab;
}

.swatch {
  display: grid;
  flex: none;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;

  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 18%);

  &.empty {
    box-shadow: none;
    outline: 1px dashed #8a8478;
    outline-offset: -1px;
  }
}

/* The same dot as on the collar: this layer is the open one. */
.open .swatch::after {
  content: '';
  width: 0.375rem;
  height: 0.375rem;

  border-radius: 50%;
  background-color: currentColor;
}

.compact .swatch {
  width: 1.5rem;
  height: 1.5rem;
}

.names {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;

  line-height: 1.3;
}

.kanji,
.muted {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.kanji {
  font-size: 1.1875rem;
}

.compact .kanji {
  font-size: 1rem;
}

.muted {
  font-size: 0.75rem;
  color: #5b5750;
}

.hex {
  flex: none;
  min-height: 2.75rem;
  margin: 0;
  padding: 0 0.375rem;

  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}

.remove {
  display: grid;
  flex: none;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;

  padding: 0;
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
