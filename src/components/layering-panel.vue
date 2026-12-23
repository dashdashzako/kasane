<script setup lang="ts">
import type { Color } from '@/data/colors'

import HarmonyNote from '@/components/harmony-note.vue'
import HexCode from '@/components/hex-code.vue'
import KimonoCollar from '@/components/kimono-collar.vue'
import LayerList from '@/components/layer-list.vue'
import { romajiOf } from '@/data/color-science'

const { active, anchor, layers, selected } = defineProps<{
  /** The layer that colours go into, counted from 0. */
  active: number
  anchor?: Color
  layers: readonly (Color | null)[]
  selected?: Color
}>()

const emit = defineEmits<{
  clear: []
  harmonise: []
  place: [color: Color]
  remove: [index: number]
  select: [index: number]
}>()
</script>

<template>
  <aside class="panel" aria-labelledby="layering-title">
    <section v-if="selected" class="selected" aria-label="Selected colour">
      <span class="swatch" :style="{ backgroundColor: selected.hex }" />
      <div class="names">
        <h2>{{ selected.kanji }}</h2>
        <p>{{ selected.reading }} · {{ romajiOf(selected) }}</p>
        <HexCode :key="selected.hepburn" class="hex" :hex-code="selected.hex" />
      </div>
      <button type="button" class="pill" @click="emit('place', selected)">
        Put in layer {{ active + 1 }}
      </button>
    </section>

    <p class="eyebrow">Kasane no irome · 襲の色目</p>
    <h2 id="layering-title" class="title">Your layering</h2>
    <p class="muted">Layer 1 is the outer collar. Pick a layer, then put a colour in it.</p>

    <KimonoCollar class="collar" :layers="layers" />
    <LayerList
      class="list"
      :active="active"
      :anchor="anchor"
      :layers="layers"
      @remove="emit('remove', $event)"
      @select="emit('select', $event)"
    />

    <HarmonyNote class="muted note" :active="active" :layers="layers" />
    <div class="actions">
      <button type="button" class="pill" :disabled="!layers[active]" @click="emit('harmonise')">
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
  </aside>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;

  padding: 1.5rem 1.75rem;
  border-left: 1px solid #d8d1c2;
  background-color: #faf7f0;

  overflow-y: auto;
}

.selected {
  --color: v-bind('selected?.hex');

  display: flex;
  align-items: center;
  gap: 1rem;

  margin-bottom: 1.5rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid #d8d1c2;

  h2 {
    margin: 0;
    font-size: 1.75rem;
    font-weight: 400;
    line-height: 1.2;
  }

  p {
    margin: 0;
    font-size: 0.8125rem;
    color: #5b5750;
  }

  /* The copy button starts flush with the names above it, and clears their last line. */
  .hex {
    margin: 0.25rem 0 0;
    padding: 0.125rem 0.5rem;
    font-size: 0.875rem;
  }
}

.swatch {
  flex: 0 0 auto;
  width: 4rem;
  height: 4rem;

  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 12%);
}

.names {
  flex: 1;
  min-width: 0;
}

.eyebrow {
  margin: 0;
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #5b5750;
}

.title {
  margin: 0.25rem 0 0;
  font-size: 1.625rem;
  font-weight: 400;
}

.muted {
  margin: 0.375rem 0 0;
  font-size: 0.8125rem;
  color: #5b5750;
}

.collar {
  flex: 0 0 auto;
  height: 12rem;
  margin: 1rem 0 0.5rem;
}

.list {
  flex: 1;
}

.note {
  margin-top: 1rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  padding-top: 0.75rem;
}
</style>
