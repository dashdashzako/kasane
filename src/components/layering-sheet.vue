<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { ref } from 'vue'

import type { Layers } from '@/composables/use-layers'
import type { Color } from '@/data/colors'
import type { LayeringIdea } from '@/data/layering-ideas'

import HistoryButton from '@/components/history-button.vue'
import KimonoCollar from '@/components/kimono-collar.vue'
import LayerList from '@/components/layer-list.vue'
import LayeringIdeas from '@/components/layering-ideas.vue'
import VisuallyHidden from '@/components/visually-hidden.vue'

defineProps<{
  canUndo: boolean
  ideas: readonly LayeringIdea[]
  layers: Layers
  /** The layer that colours go into, counted from 0. */
  open: number
  start: Color | null
}>()

const emit = defineEmits<{ more: []; select: [index: number]; undo: []; wear: [idea: number] }>()

// Short screens keep their room for the colours, until the ideas are asked for.
const expanded = ref(useMediaQuery('(min-height: 47.5rem)').value)
</script>

<template>
  <section class="sheet" aria-labelledby="layering-title">
    <VisuallyHidden><h2 id="layering-title">Your layering</h2></VisuallyHidden>
    <div class="body">
      <KimonoCollar
        class="collar"
        :depth="122"
        :height="150"
        :layers="layers"
        :open="open"
        :step="28"
        :width="150"
        @select="emit('select', $event)"
      />
      <LayerList
        class="list"
        compact
        :layers="layers"
        :open="open"
        @select="emit('select', $event)"
      />
    </div>
    <LayeringIdeas
      v-model:expanded="expanded"
      class="ideas"
      collapsible
      :ideas="ideas"
      :layers="layers"
      :start="start"
      @more="emit('more')"
      @wear="emit('wear', $event)"
    >
      <template #actions>
        <HistoryButton class="undo" kind="undo" :disabled="!canUndo" @click="emit('undo')" />
      </template>
    </LayeringIdeas>
  </section>
</template>

<style scoped>
.sheet {
  padding: 0.75rem 1rem;

  border-top: 1px solid #d8d1c2;
  border-radius: 1rem 1rem 0 0;
  background-color: #faf7f0;
  box-shadow: 0 -6px 20px rgb(0 0 0 / 8%);
}

.body {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

/* A square as tall as the list, that shrinks first when the names and codes need the room. */
.collar {
  flex: 0 1000 11.5rem;
  min-width: 6rem;
  aspect-ratio: 1;
}

.list {
  flex: 1 1 13.375rem;
  min-width: 0;
}

.ideas {
  margin-top: 0.375rem;
}

/* Under the copy icons of the list. */
.undo {
  margin-right: -0.4375rem;
}
</style>
