<script setup lang="ts">
import { computed } from 'vue'

import type { Layers, Trying } from '@/composables/use-layers'

import HexCode from '@/components/hex-code.vue'
import VisuallyHidden from '@/components/visually-hidden.vue'
import { useLayerDrag } from '@/composables/use-layer-drag'
import { inkFor, romajiOf } from '@/data/color-science'
import { nameInText, type Robe } from '@/data/historical-layerings'

const {
  compact = false,
  layers,
  open,
  readonly = false,
  robes = [],
  trying = null,
} = defineProps<{
  /** Smaller rows without romaji, dragging nor remove buttons, for phones. */
  compact?: boolean
  /** Outer collar first; `null` for an empty layer. */
  layers: Layers
  /** The layer that colours go into, counted from 0. */
  open: number
  /** Only shows the layers, none open. */
  readonly?: boolean
  /** What a historical text says of each layer. */
  robes?: readonly Robe[]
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

const isFixed = computed(() => compact || readonly)
const isOpen = (index: number) => !readonly && index === open

const placeOf = (index: number) => {
  if (trying === 'idea' || trying === 'layering' || (trying === 'colour' && index === open)) {
    return 'trying'
  }

  if (index === 0) {
    return 'outside'
  }

  if (index === layers.length - 1) {
    return robes[index]?.unlined ? 'unlined, next to the skin' : 'inside'
  }

  return null
}

const noteOf = (index: number) => {
  const color = layers[index]
  const robe = robes[index]

  return [
    color && romajiOf(color),
    color && robe && nameInText(robe, color),
    color && robe?.lining && `lined with ${robe.lining.name}`,
    placeOf(index),
  ]
    .filter(Boolean)
    .join(' · ')
}
</script>

<template>
  <ol class="layers" :class="{ compact, readonly, receiving: !isFixed && dragged }">
    <li
      v-for="(color, index) in layers"
      :key="index"
      :class="{ lifted: isLifted(index), open: isOpen(index), over: index === over }"
      :draggable="!isFixed"
      @dragend="end"
      @dragover="!isFixed && allow($event, index)"
      @dragstart="start($event, { index, kind: 'layer' }, color?.hex)"
      @drop.prevent="emit('drop', index)"
    >
      <component
        :is="readonly ? 'div' : 'button'"
        :type="readonly ? undefined : 'button'"
        class="layer"
        :aria-pressed="readonly ? undefined : isOpen(index)"
        @click="!readonly && emit('select', index)"
      >
        <VisuallyHidden>{{ `Layer ${index + 1}, ` }}</VisuallyHidden>
        <svg v-if="!isFixed" class="grip" viewBox="0 0 12 20" aria-hidden="true">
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
            {{ noteOf(index) }}
          </span>
        </span>
      </component>
      <HexCode v-if="color" :key="color.hex" class="hex" :hex-code="color.hex" />
      <button
        v-if="color && !isFixed"
        type="button"
        class="quiet"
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

.readonly li:hover {
  background-color: transparent;
}

.readonly .layer {
  cursor: default;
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
  /* Hiding the overflow would cut the descenders: leave them room without moving the rows. */
  overflow: hidden;
  margin-bottom: -0.1875rem;
  padding-bottom: 0.1875rem;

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

.compact .hex :deep(.tip-area) {
  top: 50%;
  right: 100%;
  bottom: auto;
  left: auto;

  transform: translateY(-50%);
}

.hex {
  font-size: 0.75rem;
}
</style>
