<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'
import { computed, ref } from 'vue'

import type { Color } from '@/data/colors'

import HarmonyNote from '@/components/harmony-note.vue'
import KimonoCollar from '@/components/kimono-collar.vue'
import LayerList from '@/components/layer-list.vue'

const { active, anchor, layers } = defineProps<{
  /** The layer that colours go into, counted from 0. */
  active: number
  anchor?: Color
  layers: readonly (Color | null)[]
}>()

const emit = defineEmits<{
  clear: []
  harmonise: []
  remove: [index: number]
  select: [index: number]
}>()

const open = defineModel<boolean>('open', { default: false })

/** How far the handle must travel, in pixels, for a drag to open or close the sheet. */
const DRAG_THRESHOLD = 60

const startY = ref<null | number>(null)
const offset = ref(0)
let dragged = false

const onPointerDown = (event: PointerEvent) => {
  startY.value = event.clientY
  offset.value = 0
  dragged = false
  ;(event.currentTarget as Element).setPointerCapture?.(event.pointerId)
}

const onPointerMove = (event: PointerEvent) => {
  if (startY.value === null) {
    return
  }

  const delta = event.clientY - startY.value

  // An open sheet only drags down, a closed one only up.
  offset.value = open.value ? Math.max(0, delta) : Math.min(0, delta)
  dragged ||= Math.abs(delta) > 8
}

const onPointerUp = () => {
  if (startY.value === null) {
    return
  }

  if (Math.abs(offset.value) >= DRAG_THRESHOLD) {
    open.value = offset.value < 0
  }

  startY.value = null
  offset.value = 0
}

// A tap, or Enter and Space from the keyboard, toggles; the click that ends a drag does not.
const onClick = () => {
  if (dragged) {
    dragged = false

    return
  }

  open.value = !open.value
}

onKeyStroke('Escape', () => {
  open.value = false
})

const style = computed(() =>
  offset.value ? { transform: `translateY(${offset.value}px)`, transition: 'none' } : undefined,
)
</script>

<template>
  <div v-if="open" class="backdrop" aria-hidden="true" @click="open = false" />
  <section class="sheet" :class="{ open }" :style="style" aria-labelledby="sheet-title">
    <button
      type="button"
      class="handle"
      :aria-expanded="open"
      :aria-label="open ? 'Hide layer details' : 'Show layer details'"
      @click="onClick"
      @pointercancel="onPointerUp"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
    >
      <span aria-hidden="true" />
    </button>

    <div class="heading" :class="{ hidden: !open }">
      <h2 id="sheet-title">Your layering</h2>
      <span lang="ja">襲の色目</span>
    </div>

    <div class="body">
      <KimonoCollar
        class="collar"
        :layers="layers"
        :depth="open ? 170 : 96"
        :step="open ? 28 : 16"
      />
      <LayerList
        class="list"
        :active="active"
        :anchor="anchor"
        :compact="!open"
        :layers="layers"
        @remove="emit('remove', $event)"
        @select="emit('select', $event)"
      />
    </div>

    <HarmonyNote v-if="open" class="note" :active="active" :layers="layers" />
    <div class="actions">
      <button
        type="button"
        class="pill harmonise"
        :disabled="!layers[active]"
        @click="emit('harmonise')"
      >
        Harmonise around layer {{ active + 1 }}
      </button>
      <button
        type="button"
        class="pill"
        :disabled="layers.every((color) => !color)"
        @click="emit('clear')"
      >
        Clear
      </button>
    </div>
  </section>
</template>

<style scoped>
.backdrop {
  position: absolute;
  inset: 0;
  z-index: 20;

  background-color: rgb(30 25 20 / 35%);
}

.sheet {
  display: flex;
  flex-direction: column;

  padding: 0 1.25rem 1.25rem;

  border-top: 1px solid #d8d1c2;
  border-radius: 1rem 1rem 0 0;
  background-color: #faf7f0;
  box-shadow: 0 -6px 20px rgb(0 0 0 / 8%);

  touch-action: none;

  @media (prefers-reduced-motion: no-preference) {
    transition: transform 0.3s ease;
  }

  &.open {
    position: absolute;
    inset: 4.5rem 0 0;
    z-index: 21;

    box-shadow: 0 -10px 30px rgb(0 0 0 / 18%);
  }
}

.handle {
  display: block;
  width: 100%;
  height: 1.75rem;
  margin-bottom: 0.25rem;
  padding: 0;

  border: 0;
  background: transparent;
  cursor: grab;
  touch-action: none;

  span {
    display: block;
    width: 2.5rem;
    height: 0.25rem;
    margin: 0 auto;

    border-radius: 2px;
    background-color: #a89f8c;
  }

  &:focus-visible {
    border-radius: 0.5rem;
    outline: 2px solid #2b2b2b;
    outline-offset: -2px;
  }
}

.heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;

  h2 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 400;
  }

  span {
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    color: #5b5750;
  }

  &.hidden {
    position: absolute;
    clip-path: inset(50%);
    width: 1px;
    height: 1px;
    overflow: hidden;
  }
}

.body {
  display: flex;
  gap: 1rem;
}

.collar {
  flex: 0 0 7.5rem;
  height: 8.75rem;
}

.open .body {
  flex: 1;
  flex-direction: column;
  min-height: 0;
  gap: 0.5rem;
}

.open .collar {
  flex: 0 0 auto;
  height: 14.5rem;
  margin-top: 0.75rem;
}

.list {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
}

.note {
  margin: 0.75rem 0 0;
  font-size: 0.8125rem;
  color: #5b5750;
}

.actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.875rem;
}

.harmonise {
  flex: 1;
}
</style>
