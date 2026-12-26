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
  open: number
  origin?: null | Origin
  readonly?: boolean
  start: Color | null
}>()

const emit = defineEmits<{
  move: [from: number, to: number]
  clear: []
  more: []
  restore: []
  select: [index: number]
  undo: []
  wear: [idea: number]
}>()

const linings = computed(() => origin?.robes.map(({ lining }) => lining?.color ?? null))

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
  <section class="sheet" tabindex="-1" aria-labelledby="layering-title">
    <VisuallyHidden><h2 id="layering-title">Layering</h2></VisuallyHidden>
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
        <HistoryButton class="undo" kind="undo" :aria-disabled="!canUndo" @click="emit('undo')" />
      </div>
      <LayerList
        v-else
        ref="list"
        class="list"
        compact
        :layers="layers"
        :open="open"
        @move="(from, to) => emit('move', from, to)"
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
        <button
          type="button"
          class="quiet clear"
          :aria-disabled="!canClear"
          @click="canClear && emit('clear')"
        >
          Clear
        </button>
        <HistoryButton class="undo" kind="undo" :aria-disabled="!canUndo" @click="emit('undo')" />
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

  &:focus-visible {
    outline-offset: -2px;
  }
}

.body {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.list {
  position: relative;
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

.undo {
  margin-right: -0.4375rem;
}
</style>
