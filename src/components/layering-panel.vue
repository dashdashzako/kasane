<script setup lang="ts">
import type { Layers, Trying } from '@/composables/use-layers'
import type { Color } from '@/data/colors'
import type { LayeringIdea } from '@/data/layering-ideas'

import HistoryButton from '@/components/history-button.vue'
import KimonoCollar from '@/components/kimono-collar.vue'
import LayerList from '@/components/layer-list.vue'
import LayeringIdeas from '@/components/layering-ideas.vue'
import { useLayerDrag } from '@/composables/use-layer-drag'

defineProps<{
  canRedo: boolean
  canUndo: boolean
  ideas: readonly LayeringIdea[]
  layers: Layers
  /** The layers to draw: the ones worn, or what is being tried on. */
  shown: { layers: Layers; open: number; trying: Trying }
  start: Color | null
}>()

const emit = defineEmits<{
  drop: [index: number]
  look: [idea: null | number]
  more: []
  redo: []
  remove: [index: number]
  select: [index: number]
  undo: []
  wear: [idea: number]
}>()

const { dragged } = useLayerDrag()
</script>

<template>
  <aside class="panel" aria-labelledby="layering-title">
    <div class="heading">
      <h2 id="layering-title">Your layering</h2>
      <HistoryButton kind="undo" :disabled="!canUndo" @click="emit('undo')" />
      <HistoryButton kind="redo" :disabled="!canRedo" @click="emit('redo')" />
    </div>
    <p class="hint">
      {{
        dragged
          ? 'Drop it on a layer, below or on the collar.'
          : 'Open a layer, then try colours from the cloth.'
      }}
    </p>

    <KimonoCollar
      class="collar"
      :layers="shown.layers"
      :open="shown.open"
      @drop="emit('drop', $event)"
      @select="emit('select', $event)"
    />
    <LayerList
      class="list"
      :layers="shown.layers"
      :open="shown.open"
      :trying="shown.trying"
      @drop="emit('drop', $event)"
      @remove="emit('remove', $event)"
      @select="emit('select', $event)"
    />
    <LayeringIdeas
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

.hint {
  margin: 0.125rem 0 0.75rem;
  font-size: 0.8125rem;
  color: #5b5750;
}

.collar {
  width: 100%;
  cursor: pointer;
}

.list {
  margin-top: 0.625rem;
}

.ideas {
  margin-top: 0.5rem;
}
</style>
