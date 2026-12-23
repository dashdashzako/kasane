<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { computed, ref, watchEffect } from 'vue'

import type { Color } from '@/data/colors'

import ColorCloth from '@/components/color-cloth.vue'
import FamilyTabs from '@/components/family-tabs.vue'
import LayeringPanel from '@/components/layering-panel.vue'
import LayeringSheet from '@/components/layering-sheet.vue'
import { useBrowserCapabilities } from '@/composables/use-browser-capabilities'
import { useLayers } from '@/composables/use-layers'
import { romajiOf, sortForCloth, traitsOf } from '@/data/color-science'
import { colors } from '@/data/colors'

const { layout, selected } = defineProps<{
  /** Forces a layout; by default it follows the viewport width. */
  layout?: 'desktop' | 'phone'
  selected?: Color
}>()

const cloth = sortForCloth(colors)
const familyOf = new Map(cloth.map((color) => [color.hepburn, traitsOf(color.hex).family]))

const isNarrowViewport = useMediaQuery('(max-width: 45rem)')
const isPhone = computed(() => (layout ? layout === 'phone' : isNarrowViewport.value))
const { active, anchor, clear, harmonise, layers, place, remove, select } = useLayers()

const family = ref<null | number>(null)
const sheetOpen = ref(false)
const previewed = ref<Color | null>(null)

const bands = computed(() =>
  family.value === null
    ? cloth
    : cloth.filter(({ hepburn }) => familyOf.get(hepburn) === family.value),
)

const { supportsAnimations } = useBrowserCapabilities()

// Jump straight to the selected band on first load, animate only when moving between colours.
let isFirstScroll = true

watchEffect(
  () => {
    const element = selected && document.getElementById(selected.hepburn)

    if (!element) {
      return
    }

    const behavior: ScrollOptions['behavior'] =
      supportsAnimations.value && !isFirstScroll ? 'smooth' : 'auto'

    isFirstScroll = false
    element.scrollIntoView({ behavior, block: 'center' })
  },
  { flush: 'post' },
)
</script>

<template>
  <div class="kasane" :class="{ phone: isPhone }">
    <header>
      <h1>
        <ruby>襲<rp>(</rp><rt>かさね</rt><rp>)</rp></ruby>
      </h1>
      <p class="subtitle">Traditional Colors of Japan</p>
      <p v-if="!isPhone" class="hint">
        <template v-if="previewed">
          <span class="swatch" :style="{ backgroundColor: previewed.hex }" />
          <span class="kanji">{{ previewed.kanji }}</span>
          <span class="text">
            {{ previewed.reading }} · {{ romajiOf(previewed) }} · {{ previewed.hex }}
          </span>
        </template>
        <span v-else class="text">Hover the cloth to read a colour, click to select it</span>
      </p>
    </header>

    <FamilyTabs v-if="isPhone" v-model="family" class="tabs" />

    <nav class="cloth" aria-label="Colours">
      <ColorCloth
        :colors="isPhone ? bands : cloth"
        :orientation="isPhone ? 'horizontal' : 'vertical'"
        :layer="active + 1"
        :selected="selected?.hepburn"
        @place="place"
        @preview="previewed = $event"
      />
    </nav>

    <LayeringPanel
      v-if="!isPhone"
      class="panel"
      :active="active"
      :anchor="anchor"
      :layers="layers"
      :selected="selected"
      @clear="clear"
      @harmonise="harmonise"
      @place="place"
      @remove="remove"
      @select="select"
    />
    <LayeringSheet
      v-else
      v-model:open="sheetOpen"
      :active="active"
      :anchor="anchor"
      :layers="layers"
      @clear="clear"
      @harmonise="harmonise"
      @remove="remove"
      @select="select"
    />
  </div>
</template>

<style scoped>
.kasane {
  position: relative;

  display: grid;
  grid-template-areas:
    'header panel'
    'cloth panel';
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-columns: minmax(0, 1fr) 26rem;

  height: var(--container-height);
  overflow: hidden;
}

header {
  container-type: inline-size;
  grid-area: header;

  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 1rem;

  padding: 1.25rem 1.75rem 0.875rem;
}

h1 {
  margin: 0;

  font-size: 2.75rem;
  font-weight: 400;
  line-height: 1;
}

rt {
  font-size: 0.75rem;
  letter-spacing: 0.3em;
}

.subtitle {
  flex: none;
  margin: 0;
  font-size: 1rem;
  white-space: nowrap;
}

.hint {
  display: flex;
  align-items: center;
  gap: 0.5rem;

  /*
   * A fixed, single-line box that takes the room left by the title, so that naming a colour
   * never moves the header nor the cloth under it, whatever the window width.
   */
  overflow: hidden;
  flex: 1;
  align-self: center;
  justify-content: flex-end;

  min-width: 0;
  height: 2rem;
  margin: 0;
  line-height: 1;

  font-size: 0.8125rem;
  color: #5b5750;
  font-variant-numeric: tabular-nums;

  .swatch {
    flex: none;
    width: 1.25rem;
    height: 1.25rem;

    border-radius: 50%;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 12%);
  }

  .kanji {
    flex: none;
    font-size: 1.25rem;
    color: #2b2b2b;
  }

  .text {
    overflow: hidden;
    min-width: 0;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* When the title leaves too little room, the colour details get their own line under it. */
  @container (max-width: 45rem) {
    flex-basis: 100%;
    justify-content: flex-start;
    margin-top: 0.5rem;
  }
}

.cloth {
  grid-area: cloth;
  min-height: 0;
}

.panel {
  grid-area: panel;
}

.phone {
  display: flex;
  flex-direction: column;

  header {
    padding: 1rem 1.25rem 0.5rem;
  }

  h1 {
    font-size: 2rem;
  }

  .tabs {
    padding: 0.25rem 0.625rem 0.5rem;
  }

  .cloth {
    flex: 1;
    overflow-y: auto;
  }
}
</style>
