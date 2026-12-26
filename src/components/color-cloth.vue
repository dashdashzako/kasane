<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'
import { computed, ref } from 'vue'

import type { Color } from '@/data/colors'

import VisuallyHidden from '@/components/visually-hidden.vue'
import { useLayerDrag } from '@/composables/use-layer-drag'
import { families, inkFor, romajiOf, traitsOf } from '@/data/color-science'

const {
  colors,
  orientation = 'vertical',
  selected,
  worn = [],
} = defineProps<{
  colors: readonly Color[]
  orientation?: 'horizontal' | 'vertical'
  selected?: string
  worn?: readonly string[]
}>()

const emit = defineEmits<{
  place: [color: Color]
  preview: [color: Color | null]
}>()

const { dragged, end, start } = useLayerDrag()

const lifted = computed(() =>
  dragged.value?.kind === 'colour' ? dragged.value.color.hepburn : undefined,
)

const pointed = ref<Color | null>(null)
const isArriving = ref(true)

const dismissed = ref<string>()

const point = (color: Color | null) => {
  if (color?.hepburn !== dismissed.value) {
    dismissed.value = undefined
  }

  pointed.value = color
  isArriving.value = false
  emit('preview', color)
}

const onDragStart = (event: DragEvent, color: Color) => {
  pointed.value = null
  start(event, { color, kind: 'colour' }, color.hex)
}

const onClick = (event: MouseEvent, color: Color) => {
  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    emit('place', color)
  }
}

const isNamedInJapanese = ({ hepburn }: Color) =>
  orientation === 'vertical' && !worn.includes(hepburn)

const rows = computed(() =>
  orientation === 'horizontal'
    ? [{ colors, family: undefined }]
    : families
        .map((family, index) => ({
          colors: colors.filter(({ hex }) => traitsOf(hex).family === index),
          family,
        }))
        .filter((row) => row.colors.length),
)

const tip = computed(() => {
  const hepburn = pointed.value?.hepburn ?? (isArriving.value ? selected : undefined)

  if (orientation === 'horizontal' || dragged.value || !hepburn || hepburn === dismissed.value) {
    return null
  }

  const row = rows.value.findIndex((item) => item.colors.some((color) => color.hepburn === hepburn))
  const stripes = rows.value[row]?.colors ?? []
  const index = stripes.findIndex((color) => color.hepburn === hepburn)
  const color = stripes[index]

  return color ? { color, place: (index + 0.5) / stripes.length, row } : null
})

onKeyStroke('Escape', () => {
  dismissed.value = tip.value?.color.hepburn ?? dismissed.value
})
</script>

<template>
  <div class="cloth" :class="orientation" @pointerleave="point(null)">
    <div
      v-for="(row, index) in rows"
      :key="row.family?.key ?? 'all'"
      class="row"
      :role="row.family ? 'group' : undefined"
      :aria-label="row.family?.label"
    >
      <span v-if="row.family" class="family" aria-hidden="true" lang="ja">{{
        row.family.kanji
      }}</span>
      <ol>
        <li
          v-for="color in row.colors"
          :key="color.hepburn"
          :class="{
            lifted: color.hepburn === lifted,
            selected: color.hepburn === selected,
            worn: worn.includes(color.hepburn),
          }"
          :style="{ '--color': color.hex, '--ink': inkFor(color.hex) }"
          @focusin="point(color)"
          @focusout="point(null)"
          @pointermove="point(color)"
        >
          <router-link
            :id="color.hepburn"
            :to="{ name: '/color/[hepburn]', params: { hepburn: color.hepburn } }"
            :lang="isNamedInJapanese(color) ? 'ja' : undefined"
            :aria-label="isNamedInJapanese(color) ? `${color.kanji} ${color.reading}` : undefined"
            :aria-current="color.hepburn === selected ? 'true' : undefined"
            :aria-describedby="color.hepburn === tip?.color.hepburn ? 'colour-tip' : undefined"
            :draggable="orientation === 'horizontal' ? false : undefined"
            @click="onClick($event, color)"
            @dragend="end"
            @dragstart="onDragStart($event, color)"
          >
            <template v-if="orientation === 'horizontal'">
              <span class="kanji" lang="ja">{{ color.kanji }}</span>
              <span class="reading" lang="ja">{{ color.reading }}</span>
              <span v-if="worn.includes(color.hepburn)" class="note">worn</span>
            </template>
            <VisuallyHidden v-else-if="worn.includes(color.hepburn)">
              <span lang="ja">{{ color.kanji }} {{ color.reading }}</span
              >, worn
            </VisuallyHidden>
          </router-link>
        </li>
      </ol>
      <div
        v-if="tip?.row === index"
        id="colour-tip"
        class="tip"
        :class="{ below: index === 0 }"
        role="tooltip"
        :style="{ '--place': tip.place }"
      >
        <span class="swatch" :style="{ backgroundColor: tip.color.hex }" />
        <span class="kanji" lang="ja">
          <ruby
            >{{ tip.color.kanji }}<rp>(</rp><rt>{{ tip.color.reading }}</rt
            ><rp>)</rp></ruby
          >
        </span>
        <span class="romaji"
          >{{ romajiOf(tip.color) }} · <code>{{ tip.color.hex }}</code></span
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
ol {
  display: flex;

  margin: 0;
  padding: 0;

  list-style: none;
}

li {
  position: relative;

  background-color: var(--color);
  color: var(--ink);
  forced-color-adjust: none;
}

a {
  display: block;
  color: inherit;
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }
}

.vertical {
  display: grid;
  grid-auto-rows: minmax(0, 1fr);
  gap: 0.375rem;
  height: 100%;
  padding: 0 1.75rem 1rem 0;

  .row {
    position: relative;
    display: flex;
    align-items: stretch;
    min-height: 0;
  }

  .family {
    flex: 0 0 3rem;
    align-self: center;

    font-size: 1.25rem;
    text-align: center;
    color: #5b5750;
  }

  ol {
    flex: 1;
    min-width: 0;
  }

  li {
    flex: 1 1 0;
    min-width: 0;
  }

  a {
    height: 100%;
  }

  &:not(:has(.lifted)) li:hover a,
  .lifted a,
  .selected:not(.worn) a {
    box-shadow: inset 0 0 0 2px var(--ink);
  }

  .worn::after {
    content: '';
    position: absolute;
    bottom: 0.5rem;
    left: 50%;

    width: 0.375rem;
    height: 0.375rem;

    transform: translateX(-50%);

    border-radius: 50%;
    background-color: var(--ink);
  }
}

.tip {
  position: absolute;
  bottom: calc(100% + 0.375rem);
  left: calc(3rem + (100% - 3rem) * var(--place));
  z-index: 1;

  display: grid;
  grid-template-columns: auto auto;
  gap: 0 0.75rem;
  align-items: center;

  padding: 0.5rem 0.875rem 0.5rem 0.625rem;

  transform: translateX(calc(-100% * var(--place)));
  pointer-events: none;

  border: 1px solid #d8d1c2;
  border-radius: 0.625rem;
  background-color: #faf7f0;
  box-shadow: 0 4px 14px rgb(0 0 0 / 12%);
  line-height: 1.35;
  white-space: nowrap;

  &.below {
    top: calc(100% + 0.375rem);
    bottom: auto;
  }

  .swatch {
    grid-row: span 2;
    width: 2.25rem;
    height: 2.25rem;

    border-radius: 50%;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 12%);
    forced-color-adjust: none;
  }

  .kanji {
    font-size: 1.25rem;

    ruby {
      ruby-align: center;
    }

    rt {
      ruby-align: space-around;
      font-size: 0.625rem;
      color: #5b5750;
    }
  }

  .romaji {
    font-size: 0.8125rem;
    color: #5b5750;
  }
}

.horizontal {
  ol {
    flex-direction: column;
  }

  a {
    display: flex;
    align-items: baseline;
    gap: 0.75rem;

    min-height: 2.75rem;
    padding: 0.5rem 1rem;
  }

  .kanji {
    font-size: 1.125rem;
    line-height: 1.5;
  }

  .reading {
    font-size: 0.8125rem;
  }

  .note {
    margin-left: auto;
    font-size: 0.8125rem;
  }

  .selected:not(.worn) a {
    box-shadow: inset 0 0 0 2px var(--ink);
  }
}
</style>
