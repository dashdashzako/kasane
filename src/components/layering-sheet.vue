<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { type ComponentPublicInstance, computed, ref, useTemplateRef, watch } from 'vue'

import type { Layers, Origin } from '@/composables/use-layers'
import type { Color } from '@/data/colors'
import type { LayeringIdea } from '@/data/layering-ideas'

import HistoryButton from '@/components/history-button.vue'
import KimonoCollar from '@/components/kimono-collar.vue'
import LayerList from '@/components/layer-list.vue'
import LayeringIdeas from '@/components/layering-ideas.vue'
import LayeringOrigin from '@/components/layering-origin.vue'
import VisuallyHidden from '@/components/visually-hidden.vue'

const {
  canClear = false,
  layers,
  open,
  origin = null,
  readonly = false,
} = defineProps<{
  canClear?: boolean
  canUndo: boolean
  ideas: readonly LayeringIdea[]
  layers: Layers
  /** The layer that colours go into, counted from 0. */
  open: number
  /** The historical layering that the layers come from. */
  origin?: null | Origin
  /** Only shows the collar and its name, beside the historical layerings. */
  readonly?: boolean
  start: Color | null
}>()

const emit = defineEmits<{
  clear: []
  more: []
  restore: []
  select: [index: number]
  undo: []
  wear: [idea: number]
}>()

const linings = computed(() => origin?.robes.map(({ lining }) => lining?.color ?? null))

// Short screens keep their room for the colours, until the ideas are asked for.
const expanded = ref(useMediaQuery('(min-height: 47.5rem)').value)

const list = useTemplateRef<ComponentPublicInstance>('list')

const revealOpenLayer = () => {
  const box: HTMLElement | undefined = list.value?.$el
  const row = box?.children[open]

  if (box && row) {
    const outer = box.getBoundingClientRect()
    const inner = row.getBoundingClientRect()

    box.scrollTop += Math.min(0, inner.top - outer.top) + Math.max(0, inner.bottom - outer.bottom)
  }
}

watch([() => open, () => layers, list], revealOpenLayer, { flush: 'post' })
</script>

<template>
  <section class="sheet" aria-labelledby="layering-title">
    <VisuallyHidden><h2 id="layering-title">Your layering</h2></VisuallyHidden>
    <LayeringOrigin
      v-if="origin && !readonly"
      class="origin"
      :origin="origin"
      @restore="emit('restore')"
    />
    <div class="body">
      <KimonoCollar
        class="collar"
        :depth="122"
        :height="150"
        :layers="layers"
        :linings="linings"
        :open="readonly ? undefined : open"
        :step="28"
        :width="150"
        @select="!readonly && emit('select', $event)"
      />
      <div v-if="readonly" class="worn">
        <LayeringOrigin v-if="origin" :origin="origin" @restore="emit('restore')" />
        <template v-else>
          <p>Your own colours</p>
          <p class="hint">Tap a layering to wear it</p>
        </template>
        <HistoryButton class="undo" kind="undo" :disabled="!canUndo" @click="emit('undo')" />
      </div>
      <LayerList
        v-else
        ref="list"
        class="list"
        compact
        :layers="layers"
        :open="open"
        @select="emit('select', $event)"
      />
    </div>
    <LayeringIdeas
      v-if="!readonly"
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
        <button type="button" class="quiet clear" :disabled="!canClear" @click="emit('clear')">
          Clear
        </button>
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

/* Lists of more than four layers scroll, to leave room for the colours. */
.list {
  flex: 1 1 13.375rem;
  overflow-y: auto;
  min-width: 0;
  max-height: 13.5rem;
}

.worn {
  display: flex;
  flex: 1 1 13.375rem;
  flex-direction: column;
  min-width: 0;

  p {
    margin: 0;
  }

  .hint {
    font-size: 0.8125rem;
    color: #5b5750;
  }

  .undo {
    align-self: flex-end;
  }
}

/* A square as tall as the list, that shrinks first when the names and codes need the room. */
.collar {
  flex: 0 1000 11.5rem;
  min-width: 6rem;
  aspect-ratio: 1;
}

.ideas {
  margin-top: 0.375rem;
}

.clear {
  padding: 0 0.25rem;
  font-size: 0.8125rem;
}

/* Under the copy icons of the list. */
.undo {
  margin-right: -0.4375rem;
}
</style>
