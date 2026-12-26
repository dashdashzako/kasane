<script setup lang="ts">
import { computed } from 'vue'

import type { Layers, Origin, Trying } from '@/composables/use-layers'
import type { Color } from '@/data/colors'
import type { LayeringIdea } from '@/data/layering-ideas'

import HistoryButton from '@/components/history-button.vue'
import KimonoCollar from '@/components/kimono-collar.vue'
import LayerList from '@/components/layer-list.vue'
import LayeringIdeas from '@/components/layering-ideas.vue'
import LayeringOrigin from '@/components/layering-origin.vue'
import { useLayerDrag } from '@/composables/use-layer-drag'

const {
  canClear = false,
  readonly = false,
  shown,
} = defineProps<{
  canClear?: boolean
  canRedo: boolean
  canUndo: boolean
  ideas: readonly LayeringIdea[]
  layers: Layers
  /** Only shows the layers, without the means to change their colours. */
  readonly?: boolean
  /** The layers to draw: the ones worn, or what is being tried on. */
  shown: { layers: Layers; open: number; origin: null | Origin; trying: Trying }
  start: Color | null
}>()

const emit = defineEmits<{
  clear: []
  drop: [index: number]
  look: [idea: null | number]
  more: []
  redo: []
  remove: [index: number]
  restore: []
  select: [index: number]
  undo: []
  wear: [idea: number]
}>()

const { dragged } = useLayerDrag()

const linings = computed(() => shown.origin?.robes.map(({ lining }) => lining?.color ?? null))

const hint = computed(() => {
  if (dragged.value) {
    return 'Drop it on a layer, below or on the collar.'
  }

  return readonly ? 'Your own colours.' : 'Open a layer, then try colours from the cloth.'
})
</script>

<template>
  <aside class="panel" aria-labelledby="layering-title">
    <div class="heading">
      <h2 id="layering-title">Your layering</h2>
      <button
        v-if="!readonly"
        type="button"
        class="quiet clear"
        :disabled="!canClear"
        @click="emit('clear')"
      >
        Clear
      </button>
      <HistoryButton kind="undo" :disabled="!canUndo" @click="emit('undo')" />
      <HistoryButton kind="redo" :disabled="!canRedo" @click="emit('redo')" />
    </div>
    <LayeringOrigin
      v-if="shown.origin && !dragged"
      class="origin"
      :origin="shown.origin"
      :trying="shown.trying === 'layering'"
      @restore="emit('restore')"
    />
    <p v-else class="hint" :class="{ origin: shown.origin }">{{ hint }}</p>

    <KimonoCollar
      class="collar"
      :class="{ readonly }"
      :layers="shown.layers"
      :linings="linings"
      :open="readonly ? undefined : shown.open"
      @drop="emit('drop', $event)"
      @select="!readonly && emit('select', $event)"
    />
    <LayerList
      class="list"
      :layers="shown.layers"
      :open="shown.open"
      :readonly="readonly"
      :robes="shown.origin?.robes"
      :trying="shown.trying"
      @drop="emit('drop', $event)"
      @remove="emit('remove', $event)"
      @select="emit('select', $event)"
    />
    <LayeringIdeas
      v-if="!readonly"
      class="ideas"
      :ideas="ideas"
      :layers="layers"
      :start="start"
      @look="emit('look', $event)"
      @more="emit('more')"
      @wear="emit('wear', $event)"
    />
  </aside>
</template>

<style scoped>
.panel {
  padding: 1.25rem 1.75rem;
  border-left: 1px solid #d8d1c2;
  background-color: #faf7f0;

  overflow-y: auto;
}

.heading {
  display: flex;
  align-items: center;
}

h2 {
  flex: 1;
  margin: 0;
  font-size: 1.625rem;
  font-weight: 400;
}

.clear {
  padding: 0 0.5rem;
  font-size: 0.875rem;
}

.hint {
  margin: 0.125rem 0 0.75rem;
  font-size: 0.8125rem;
  color: #5b5750;
}

.hint.origin,
.origin {
  min-height: 2.75rem;
  margin: 0 0 0.375rem;
}

.collar {
  width: 100%;
  cursor: pointer;

  &.readonly {
    cursor: default;
  }
}

.list {
  margin-top: 0.625rem;
}

.ideas {
  margin-top: 0.5rem;
}
</style>
