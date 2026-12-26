<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue'

import KimonoSleeve from '@/components/kimono-sleeve.vue'
import MixedText from '@/components/mixed-text.vue'
import SourceReference from '@/components/source-reference.vue'
import VisuallyHidden from '@/components/visually-hidden.vue'
import {
  caveatOf,
  type HistoricalLayering,
  historicalLayerings,
  robesOf,
  texts,
  versionOf,
  whenOf,
} from '@/data/historical-layerings'

const {
  compact = false,
  layering,
  text,
  worn = false,
} = defineProps<{
  compact?: boolean
  layering: HistoricalLayering
  text?: string
  worn?: boolean
}>()

const emit = defineEmits<{
  recolour: []
  wear: []
}>()

const details = useTemplateRef('details')
const wornNote = useTemplateRef('wornNote')

const wear = async () => {
  emit('wear')
  await nextTick()
  wornNote.value?.focus()
}

watch(
  () => layering.id,
  () => {
    if (details.value) {
      details.value.scrollTop = 0
    }
  },
  { flush: 'post' },
)

const version = computed(() => versionOf(layering, text))
const robes = computed(() => robesOf(version.value))
const source = computed(() => texts.find(({ id }) => id === version.value.text)!)

const versions = computed(() =>
  layering.versions.map((item) => ({
    isShown: item === version.value,
    label: texts.find(({ id }) => id === item.text)!.label,
    text: item.text,
  })),
)

const neighbours = computed(() => {
  const count = historicalLayerings.length
  const index = historicalLayerings.findIndex(({ id }) => id === layering.id)

  return {
    next: historicalLayerings[(index + 1) % count]!,
    previous: historicalLayerings[(index - 1 + count) % count]!,
  }
})

const noteOf = (index: number) => {
  const robe = robes.value[index]

  if (robe?.lining) {
    return `lined with ${robe.lining.name}`
  }

  if (robe?.unlined) {
    return 'unlined, next to the skin'
  }

  return index === 0 ? 'outside' : index === robes.value.length - 1 ? 'inside' : null
}
</script>

<template>
  <article ref="details" tabindex="-1" class="details" :class="{ compact }">
    <nav class="links" aria-label="Other layerings">
      <router-link class="quiet" :to="{ name: '/layerings' }">All layerings</router-link>
      <router-link
        class="quiet previous"
        :to="{ name: '/layerings/[id]', params: { id: neighbours.previous.id } }"
        ><span aria-hidden="true">{{ compact ? '←' : '←\u00a0' }}</span
        ><VisuallyHidden>Previous:</VisuallyHidden>{{ ' '
        }}<component :is="compact ? VisuallyHidden : 'span'" lang="ja">{{
          neighbours.previous.kanji
        }}</component></router-link
      >
      <router-link
        class="quiet"
        :to="{ name: '/layerings/[id]', params: { id: neighbours.next.id } }"
        ><VisuallyHidden>Next:</VisuallyHidden>{{ ' '
        }}<component :is="compact ? VisuallyHidden : 'span'" lang="ja">{{
          neighbours.next.kanji
        }}</component
        ><span aria-hidden="true">{{ compact ? '→' : '\u00a0→' }}</span></router-link
      >
    </nav>

    <div :key="layering.id" class="body">
      <div class="text">
        <h2 lang="ja">{{ layering.kanji }}</h2>
        <p class="name">{{ layering.name }}</p>
        <p class="muted">{{ layering.gloss }}</p>

        <nav v-if="versions.length > 1" class="versions" aria-label="Versions">
          <router-link
            v-for="item in versions"
            :key="item.text"
            :aria-current="item.isShown ? 'true' : undefined"
            replace
            :to="{
              name: '/layerings/[id]',
              params: { id: layering.id },
              query: { text: item.text },
            }"
            >{{ item.label }}</router-link
          >
        </nav>

        <div class="actions">
          <span v-if="worn" ref="wornNote" class="worn" tabindex="-1">Worn</span>
          <button v-else type="button" class="wear" @click="wear">Wear it</button>
          <button type="button" class="recolour" @click="emit('recolour')">
            Change its colours
          </button>
        </div>
      </div>

      <KimonoSleeve
        class="sleeve"
        :label="`Sleeve of ${layering.name}: ${robes.map(({ name }) => name).join(', ')}`"
        :robes="robes"
      />

      <ol v-if="compact" class="robes">
        <li v-for="(robe, index) in robes" :key="index">
          <span class="dot" :style="{ backgroundColor: robe.color.hex }" />
          <span class="robe">
            <span lang="ja">{{ robe.name }}</span>
            <span class="muted"><MixedText :text="noteOf(index) ?? ''" /></span>
          </span>
          <span class="muted" lang="ja">{{ robe.color.kanji }}</span>
          <code>{{ robe.color.hex }}</code>
        </li>
      </ol>

      <div class="facts">
        <h3>When</h3>
        <p><MixedText :text="whenOf(layering, version)" /></p>
        <h3>Source</h3>
        <p><SourceReference :reference="source" /></p>
        <p class="caveat"><MixedText :text="caveatOf(version)" /></p>
      </div>
    </div>
  </article>
</template>

<style scoped>
.details {
  position: relative;
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 0 1.75rem 1.25rem;
}

.links {
  display: flex;
  flex: none;
  margin: 0 -0.75rem;

  a {
    padding: 0 0.5rem;
    text-decoration: none;
  }

  .previous {
    margin-left: auto;
  }
}

.body {
  flex: 1;

  display: grid;
  grid-template:
    'text sleeve' auto
    'facts sleeve' 1fr / 20rem minmax(0, 1fr);
  gap: 0 1.5rem;
  overflow-y: auto;

  min-height: 0;
  padding-top: 1rem;
}

.text {
  grid-area: text;
}

.sleeve {
  position: sticky;
  top: 0;
  grid-area: sleeve;

  width: 100%;
  height: 100%;
  max-height: calc(var(--container-height) - 11rem);
}

.facts {
  grid-area: facts;
}

h2 {
  margin: 0;
  font-size: 3rem;
  font-weight: 400;
  line-height: 1.1;
}

h3 {
  margin: 1rem 0 0.125rem;
  font-size: 1rem;
  font-weight: 400;
}

p {
  margin: 0;
}

.name {
  margin-top: 0.375rem;
  font-size: 1.1875rem;
}

.muted,
.facts p {
  color: #5b5750;
}

.muted {
  font-size: 0.9375rem;
}

.facts p {
  font-size: 0.9375rem;
}

.facts .caveat {
  margin-top: 0.875rem;
  font-size: 0.8125rem;
}

.versions {
  display: flex;
  gap: 0.25rem;
  margin-top: 0.875rem;

  a {
    display: grid;
    flex: 1;
    place-items: center;
    min-height: 2.75rem;

    border-radius: 0.625rem;
    color: inherit;
    font-size: 0.9375rem;
    text-decoration: none;

    &:hover {
      background-color: rgb(0 0 0 / 5%);
    }

    &[aria-current] {
      background-color: #e9e1cf;
    }
  }
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.25rem 0.75rem;
  margin-top: 0.875rem;

  button {
    min-height: 2.75rem;

    border: 0;
    border-radius: 0.625rem;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 0.9375rem;
    cursor: pointer;
  }

  .wear {
    padding: 0 1.125rem;
    background-color: #e9e1cf;
  }

  .recolour {
    padding: 0 0.25rem;
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
}

.worn {
  padding-right: 0.5rem;
  font-size: 0.9375rem;

  &::after {
    content: '';
    display: inline-block;
    width: 0.375rem;
    height: 0.375rem;
    margin-left: 0.375rem;

    vertical-align: middle;
    border-radius: 50%;
    background-color: currentColor;

    @media (forced-colors: active) {
      background-color: CanvasText;
    }
  }
}

@container (width < 34rem) {
  .body {
    grid-template: 'text' 'sleeve' 'facts' / minmax(0, 1fr);
    align-content: start;
  }

  .sleeve {
    position: static;
    height: 18rem;
    margin-top: 0.75rem;
  }
}

.compact {
  overflow-y: auto;
  padding: 0 1.25rem 1.75rem;

  .body {
    display: block;
    flex: none;
    overflow: visible;
    padding-top: 0.25rem;
  }

  h2 {
    font-size: 2.25rem;
  }

  .sleeve {
    position: static;
    width: calc(100% + 1.25rem);
    height: 18rem;
    margin-top: 0.75rem;
  }
}

.robes {
  margin: 0.625rem 0 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    min-height: 2.75rem;

    border-bottom: 1px solid #e6dfd0;
    line-height: 1.25;
  }

  .dot {
    flex: none;
    width: 1.5rem;
    height: 1.5rem;

    border-radius: 50%;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 14%);
    forced-color-adjust: none;
  }

  .robe {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }

  .muted,
  code {
    font-size: 0.75rem;
  }
}
</style>
