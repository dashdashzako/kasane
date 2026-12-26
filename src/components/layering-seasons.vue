<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'

import type { Origin } from '@/composables/use-layers'

import LayeringSources from '@/components/layering-sources.vue'
import LayeringSwatch from '@/components/layering-swatch.vue'
import {
  type HistoricalLayering,
  historicalLayerings,
  robesOf,
  type SeasonId,
  seasonsFrom,
  versionOf,
} from '@/data/historical-layerings'

const {
  compact = false,
  current,
  origin = null,
} = defineProps<{
  /** One season at a time, a layering per row, for phones. */
  compact?: boolean
  /** The season in progress, shown first. */
  current: SeasonId
  /** The layering worn, to mark it. */
  origin?: null | Origin
}>()

const emit = defineEmits<{
  /** The layering under the pointer or keyboard focus, `null` once it leaves. */
  look: [layering: HistoricalLayering | null]
  wear: [layering: HistoricalLayering]
}>()

const groups = computed(() =>
  seasonsFrom(current).map((season) => ({
    ...season,
    items: historicalLayerings
      .filter((layering) => layering.season === season.id)
      .map((layering) => ({ layering, robes: robesOf(versionOf(layering)) })),
  })),
)

const chosen = ref(current)
const shown = computed(() =>
  compact ? groups.value.filter(({ id }) => id === chosen.value) : groups.value,
)

const isWorn = (layering: HistoricalLayering) =>
  origin?.changed === 0 &&
  origin.ref.id === layering.id &&
  origin.ref.text === versionOf(layering).text
const isChanged = (layering: HistoricalLayering) =>
  origin?.ref.id === layering.id && !isWorn(layering)

const scroller = useTemplateRef('scroller')
const sources = useTemplateRef('sources')

// Another season is another list: start from its first layering.
watch(
  chosen,
  () => {
    if (scroller.value) {
      scroller.value.scrollTop = 0
    }
  },
  { flush: 'post' },
)
</script>

<template>
  <div class="seasons" :class="{ compact }">
    <div v-if="compact" class="tabs" role="group" aria-label="Seasons">
      <button
        v-for="season in groups"
        :key="season.id"
        type="button"
        :aria-label="`${season.kanji} ${season.label}`"
        :aria-pressed="season.id === chosen"
        @click="chosen = season.id"
      >
        {{ season.kanji }}
      </button>
    </div>

    <div ref="scroller" class="scroller">
      <p class="credit">
        {{ historicalLayerings.length }} layerings from three court dress manuals.
        <router-link :to="{ name: '/layerings', hash: '#sources' }" @click="sources?.show()"
          >Sources</router-link
        >
      </p>

      <section v-for="season in shown" :key="season.id" :aria-labelledby="`season-${season.id}`">
        <h2
          :id="`season-${season.id}`"
          :aria-label="season.id === current ? `${season.label}, in season now` : season.label"
        >
          <span v-if="!compact" class="kanji">{{ season.kanji }}</span>
          <span>{{ season.label }}</span>
          <span v-if="season.id === current" class="now">in season now</span>
        </h2>
        <ul>
          <li v-for="{ layering, robes } in season.items" :key="layering.id">
            <button
              type="button"
              class="layering"
              :aria-label="`${layering.kanji} ${layering.name}, ${layering.gloss}`"
              :aria-pressed="isWorn(layering)"
              :class="{ changed: isChanged(layering) }"
              @blur="emit('look', null)"
              @click="emit('wear', layering)"
              @focus="emit('look', layering)"
              @pointerenter="emit('look', layering)"
              @pointerleave="emit('look', null)"
            >
              <LayeringSwatch
                class="swatch"
                :direction="compact ? 'row' : 'column'"
                :robes="robes"
              />
              <span class="names">
                <span class="kanji">{{ layering.kanji }}</span>
                <span class="name">{{ layering.name }}</span>
              </span>
            </button>
          </li>
        </ul>
      </section>

      <LayeringSources ref="sources" class="sources" />
    </div>
  </div>
</template>

<style scoped>
.seasons {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.scroller {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  padding: 0 1.75rem 1rem;
}

.credit {
  margin: 0 0 0.5rem;
  font-size: 0.875rem;
  color: #5b5750;

  a {
    padding: 0.375rem 0.25rem;

    color: #2b2b2b;
    text-underline-offset: 0.2em;
  }
}

section {
  padding-bottom: 1rem;
}

h2 {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin: 0 0 0.375rem;

  font-size: 1rem;
  font-weight: 400;
  color: #5b5750;

  .kanji {
    font-size: 1.25rem;
    color: #2b2b2b;
  }
}

.now {
  padding: 0 0.625rem;

  border-radius: 0.625rem;
  background-color: #e9e1cf;
  color: #2b2b2b;
  font-size: 0.8125rem;
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
  gap: 0.625rem 0.75rem;

  margin: 0;
  padding: 0;

  list-style: none;
}

.layering {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100%;
  padding: 0;

  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 1.3;
  text-align: left;
  cursor: pointer;

  .swatch {
    height: 5.25rem;
  }

  .names {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .name {
    font-size: 0.75rem;
    color: #5b5750;
  }

  /* The same dot as on the cloth: this layering is the one worn, or hollow once changed. */
  &[aria-pressed='true'] .kanji::after,
  &.changed .kanji::after {
    content: '';
    display: inline-block;
    width: 0.4375rem;
    height: 0.4375rem;
    margin-left: 0.375rem;

    vertical-align: middle;
    border: 1px solid currentColor;
    border-radius: 50%;
  }

  &[aria-pressed='true'] .kanji::after {
    background-color: currentColor;
  }

  @media (hover: hover) {
    &:hover .swatch {
      box-shadow: 0 0 0 2px #b5ad9e;
    }
  }
}

.compact {
  .tabs {
    display: flex;
    gap: 0.25rem;
    padding: 0.25rem 0.625rem 0.5rem;

    button {
      flex: 1;
      min-height: 2.75rem;
      padding: 0;

      border: 0;
      border-radius: 0.625rem;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 1.0625rem;
      cursor: pointer;

      &[aria-pressed='true'] {
        background-color: #e9e1cf;
      }
    }
  }

  .scroller {
    padding: 0 1.25rem 1rem;
  }

  h2 {
    font-size: 0.875rem;
  }

  ul {
    display: block;
  }

  li {
    border-bottom: 1px solid #e3dccb;
  }

  .layering {
    flex-direction: row-reverse;
    align-items: center;
    gap: 0.75rem;
    min-height: 3.5rem;

    .names {
      flex: 0 0 9rem;
    }

    .swatch {
      flex: 1;
      height: 2.75rem;
    }

    .kanji {
      font-size: 1.125rem;
    }
  }
}
</style>
