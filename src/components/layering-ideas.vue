<script setup lang="ts">
import type { Layers } from '@/composables/use-layers'
import type { Color } from '@/data/colors'
import type { LayeringIdea } from '@/data/layering-ideas'

import KimonoCollar from '@/components/kimono-collar.vue'

const {
  collapsible = false,
  ideas,
  layers,
  start,
} = defineProps<{
  /** One scrolling row that the heading opens and closes, for phones. */
  collapsible?: boolean
  ideas: readonly LayeringIdea[]
  /** The layers worn now, to mark the idea they come from. */
  layers: Layers
  /** The colour that the ideas start from. */
  start: Color | null
}>()

const emit = defineEmits<{ look: [idea: null | number]; more: []; wear: [idea: number] }>()

const expanded = defineModel<boolean>('expanded', { default: true })

const isWorn = (idea: LayeringIdea) =>
  idea.layers.every((color, index) => color.hepburn === layers[index]?.hepburn)
</script>

<template>
  <section class="ideas" :class="{ collapsible }" aria-labelledby="ideas-title">
    <div class="heading">
      <h3 id="ideas-title">
        <button
          v-if="collapsible && start"
          type="button"
          class="toggle"
          :aria-expanded="expanded"
          @click="expanded = !expanded"
        >
          Ideas around {{ start.kanji }}
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </button>
        <template v-else>{{ start ? `Ideas around ${start.kanji}` : 'Ideas' }}</template>
      </h3>
      <button
        v-if="start && (!collapsible || expanded)"
        type="button"
        class="more"
        @click="emit('more')"
      >
        Other shades
      </button>
      <slot name="actions" />
    </div>

    <p v-if="!start" class="muted">Pick a colour for this layer to see ideas around it.</p>
    <ul v-else-if="!collapsible || expanded">
      <li v-for="(idea, index) in ideas" :key="idea.key">
        <button
          type="button"
          class="idea"
          :aria-pressed="isWorn(idea)"
          @blur="emit('look', null)"
          @click="emit('wear', index)"
          @focus="emit('look', index)"
          @pointerenter="emit('look', index)"
          @pointerleave="emit('look', null)"
        >
          <KimonoCollar
            class="collar"
            decorative
            :depth="50"
            :height="60"
            :layers="idea.layers"
            :step="12"
            :width="120"
          />
          <span class="label">{{ idea.label }}</span>
          <span v-if="!collapsible" class="muted">{{ idea.rule }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.heading {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 2.75rem;
}

h3 {
  flex: 1;
  min-width: 0;
  margin: 0;

  font-size: 1.125rem;
  font-weight: 400;
}

.toggle,
.more {
  min-height: 2.75rem;

  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.toggle {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0;
  text-align: left;

  &[aria-expanded='false'] svg {
    transform: rotate(180deg);
  }
}

.more {
  flex: none;
  padding: 0 0.375rem;

  font-size: 0.8125rem;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

ul {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.625rem 0.75rem;

  margin: 0;
  padding: 0.25rem 0 0;

  list-style: none;
}

.idea {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0;

  border: 0;
  border-radius: 0.375rem;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 1.25;
  text-align: left;
  cursor: pointer;

  /* The same dot as on the cloth: this idea is the one worn. */
  &[aria-pressed='true'] .label::after {
    content: '';
    display: inline-block;
    width: 0.375rem;
    height: 0.375rem;
    margin-left: 0.375rem;

    vertical-align: middle;
    border-radius: 50%;
    background-color: currentColor;
  }
}

.collar {
  width: 100%;
}

.label {
  margin-top: 0.375rem;
  font-size: 0.875rem;
  white-space: nowrap;
}

.muted {
  margin: 0;
  font-size: 0.75rem;
  color: #5b5750;
}

.collapsible {
  h3 {
    font-size: 1rem;
  }

  /* Bleeds to the edges of the sheet, where the cut-off idea tells that the row scrolls. */
  ul {
    display: flex;
    overflow-x: auto;
    scrollbar-width: none;

    margin: 0 -1rem;
    padding: 0.375rem 1rem 0.25rem;
  }

  li {
    flex: none;
    width: 6.25rem;
  }
}
</style>
