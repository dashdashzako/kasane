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
import { families, sortForCloth, traitsOf } from '@/data/color-science'
import { colors } from '@/data/colors'

const { layout, selected } = defineProps<{
  /** Forces a layout; by default it follows the viewport width. */
  layout?: 'desktop' | 'phone'
  selected?: Color
}>()

const cloth = sortForCloth(colors)
const familyOf = new Map(cloth.map((color) => [color.hepburn, traitsOf(color.hex).family]))
const familyWidths = families.map(
  (family, index) => cloth.filter(({ hepburn }) => familyOf.get(hepburn) === index).length,
)

const isNarrowViewport = useMediaQuery('(max-width: 45rem)')
const isPhone = computed(() => (layout ? layout === 'phone' : isNarrowViewport.value))
const { add, anchor, clear, harmonise, layers, remove } = useLayers()

const family = ref<null | number>(null)
const sheetOpen = ref(false)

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
      <p v-if="!isPhone" class="hint">Hover the cloth to read a colour, click to select it</p>
    </header>

    <FamilyTabs v-if="isPhone" v-model="family" class="tabs" />

    <nav class="cloth" aria-label="Colours">
      <ColorCloth
        :colors="isPhone ? bands : cloth"
        :orientation="isPhone ? 'horizontal' : 'vertical'"
        :selected="selected?.hepburn"
        @add="add"
      />
    </nav>

    <div v-if="!isPhone" class="families" aria-hidden="true">
      <span
        v-for="(item, index) in families"
        :key="item.key"
        :style="{ flexGrow: familyWidths[index] }"
      >
        {{ item.kanji }}
      </span>
    </div>

    <LayeringPanel
      v-if="!isPhone"
      class="panel"
      :anchor="anchor"
      :layers="layers"
      :selected="selected"
      @add="add"
      @clear="clear"
      @harmonise="harmonise"
      @remove="remove"
    />
    <LayeringSheet
      v-else
      v-model:open="sheetOpen"
      :anchor="anchor"
      :layers="layers"
      @clear="clear"
      @harmonise="harmonise"
      @remove="remove"
    />
  </div>
</template>

<style scoped>
.kasane {
  position: relative;

  display: grid;
  grid-template-areas:
    'header panel'
    'cloth panel'
    'families panel';
  grid-template-rows: auto minmax(0, 1fr) auto;
  grid-template-columns: minmax(0, 1fr) 26rem;

  height: var(--container-height);
  overflow: hidden;
}

header {
  grid-area: header;

  display: flex;
  align-items: baseline;
  gap: 1rem;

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
  margin: 0;
  font-size: 1rem;
}

.hint {
  margin: 0 0 0 auto;
  font-size: 0.8125rem;
  color: #5b5750;
}

.cloth {
  grid-area: cloth;
  min-height: 0;
}

.families {
  grid-area: families;

  display: flex;
  padding: 0.5rem 1.75rem 1rem;

  font-size: 0.8125rem;
  color: #5b5750;

  span {
    flex-basis: 0;
    min-width: 0;
    padding-left: 0.375rem;
    border-left: 1px solid #b9b2a3;
  }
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
