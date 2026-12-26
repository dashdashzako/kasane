<script setup lang="ts">
import { computed, nextTick, useTemplateRef } from 'vue'

import type { Layers, Trying } from '@/composables/use-layers'

import HexCode from '@/components/hex-code.vue'
import MixedText from '@/components/mixed-text.vue'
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
  compact?: boolean
  layers: Layers
  open: number
  readonly?: boolean
  robes?: readonly Robe[]
  trying?: Trying
}>()

const emit = defineEmits<{
  drop: [index: number]
  move: [from: number, to: number]
  remove: [index: number]
  select: [index: number]
}>()

const list = useTemplateRef('list')

const moves = [
  { by: -1, direction: 'up', path: 'M12 19V5M6 11l6-6 6 6' },
  { by: 1, direction: 'down', path: 'M12 5v14M6 13l6 6 6-6' },
]

const canMove = (to: number) => to >= 0 && to < layers.length

const move = async (from: number, { by, direction }: (typeof moves)[number]) => {
  const to = from + by

  if (canMove(to)) {
    emit('move', from, to)
    await nextTick()
    list.value?.children[to]?.querySelector<HTMLElement>(`.${direction}`)?.focus()
  }
}

const empty = (event: MouseEvent, index: number) => {
  const row = (event.currentTarget as HTMLElement).closest('li')

  row?.querySelector<HTMLElement>('.layer')?.focus()
  emit('remove', index)
}

const { allow, dragged, end, over, start } = useLayerDrag()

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
  <ol ref="list" class="layers" :class="{ compact, readonly, receiving: !isFixed && dragged }">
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
          <span v-if="color" class="kanji" lang="ja">{{ color.kanji }}</span>
          <span v-else class="muted">Empty</span>
          <span v-if="!compact" class="muted">
            <MixedText :text="noteOf(index)" />
          </span>
        </span>
      </component>
      <span v-if="!readonly" class="moves">
        <button
          v-for="item in moves"
          :key="item.direction"
          type="button"
          :class="item.direction"
          :aria-disabled="!canMove(index + item.by)"
          :aria-label="`Move layer ${index + 1} ${item.direction}`"
          @click="move(index, item)"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="item.path" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </button>
      </span>
      <HexCode v-if="color" :key="color.hex" class="hex" :hex-code="color.hex" />
      <button
        v-if="color && !isFixed"
        type="button"
        class="quiet"
        :aria-label="`Empty layer ${index + 1}`"
        @click="empty($event, index)"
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
  position: relative;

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
  forced-color-adjust: none;

  &.empty {
    box-shadow: none;
    outline: 1px dashed #8a8478;
    outline-offset: -1px;
  }
}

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

.moves {
  display: flex;
  flex: none;
  flex-direction: column;

  button {
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 1.5rem;
    padding: 0;

    border: 0;
    border-radius: 0.375rem;
    background: transparent;
    color: #5b5750;
    cursor: pointer;

    &:focus-visible {
      outline-offset: -2px;
    }

    &[aria-disabled='true'] {
      opacity: 0.35;
      cursor: default;
    }

    @media (hover: hover) {
      &:hover:not([aria-disabled='true']) {
        background-color: rgb(0 0 0 / 5%);
        color: #111;
      }
    }
  }
}

.compact li:has(:focus-visible) .hex :deep(svg),
.compact:not(:has(:focus-visible)) .open .hex :deep(svg) {
  display: none;
}

li:not(.open, :has(:focus-visible)) .moves,
.layers:has(:focus-visible) li:not(:has(:focus-visible)) .moves {
  position: absolute;
  clip-path: inset(50%);
}

.compact {
  padding-block: 0.125rem;
}

.compact .moves {
  order: 1;
  margin: -0.125rem 0 -0.125rem -0.375rem;

  button {
    width: 2rem;
  }
}

.hex {
  font-size: 0.75rem;
}
</style>
