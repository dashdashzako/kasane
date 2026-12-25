<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { computed, ref, useTemplateRef, watch, watchEffect } from 'vue'

import type { Color } from '@/data/colors'

import ColorCloth from '@/components/color-cloth.vue'
import FamilyTabs from '@/components/family-tabs.vue'
import LayeringPanel from '@/components/layering-panel.vue'
import LayeringSheet from '@/components/layering-sheet.vue'
import { useBrowserCapabilities } from '@/composables/use-browser-capabilities'
import { useLayerDrag } from '@/composables/use-layer-drag'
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
const {
  canRedo,
  canUndo,
  drop,
  ideas,
  layers,
  moreIdeas,
  place,
  redo,
  remove,
  select,
  shown,
  start,
  tryColor,
  tryIdea,
  undo,
  wear,
} = useLayers()
const { dragged, leave, take } = useLayerDrag()

const family = ref<null | number>(null)
const previewed = ref<Color | null>(null)

/** The header names the colour dragged or under the pointer, else the one of the address. */
const named = computed(() =>
  dragged.value?.kind === 'colour' ? dragged.value.color : (previewed.value ?? selected),
)

const worn = computed(() => layers.value.flatMap((color) => (color ? [color.hepburn] : [])))

const preview = (color: Color | null) => {
  // A finger does not hover: on phones, a tap puts the colour in the layer right away.
  if (!isPhone.value) {
    previewed.value = color
    tryColor(color)
  }
}

const bands = computed(() =>
  family.value === null
    ? cloth
    : cloth.filter(({ hepburn }) => familyOf.get(hepburn) === family.value),
)

const clothArea = useTemplateRef('clothArea')

// Another family is another list: start from its first colour.
watch(
  family,
  () => {
    if (clothArea.value) {
      clothArea.value.scrollTop = 0
    }
  },
  { flush: 'post' },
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

    // A colour picked on the cloth is already in view: do not move it from under the pointer.
    element.scrollIntoView({ behavior, block: isFirstScroll ? 'center' : 'nearest' })
    isFirstScroll = false
  },
  { flush: 'post' },
)
</script>

<template>
  <div class="kasane" :class="{ phone: isPhone }" @dragover="leave">
    <header>
      <h1>
        <ruby>襲<rp>(</rp><rt>かさね</rt><rp>)</rp></ruby>
      </h1>
      <p class="subtitle">Traditional Colors of Japan</p>
      <p v-if="!isPhone" class="hint">
        <template v-if="named">
          <span class="swatch" :style="{ backgroundColor: named.hex }" />
          <span class="kanji">
            <ruby
              >{{ named.kanji }}<rp>(</rp><rt>{{ named.reading }}</rt
              ><rp>)</rp></ruby
            >
          </span>
          <span class="text">{{ romajiOf(named) }} · {{ named.hex }}</span>
        </template>
        <span v-else class="text"
          >Hover the cloth to try a colour on the open layer, click to keep it</span
        >
      </p>
    </header>

    <FamilyTabs v-if="isPhone" v-model="family" class="tabs" />

    <nav ref="clothArea" class="cloth" aria-label="Colours">
      <ColorCloth
        :colors="isPhone ? bands : cloth"
        :orientation="isPhone ? 'horizontal' : 'vertical'"
        :selected="selected?.hepburn"
        :worn="worn"
        @place="place($event)"
        @preview="preview"
      />
    </nav>

    <LayeringPanel
      v-if="!isPhone"
      class="panel"
      :can-redo="canRedo"
      :can-undo="canUndo"
      :ideas="ideas"
      :layers="layers"
      :shown="shown"
      :start="start"
      @drop="drop(take(), $event)"
      @look="tryIdea"
      @more="moreIdeas"
      @redo="redo"
      @remove="remove"
      @select="select"
      @undo="undo"
      @wear="wear"
    />
    <LayeringSheet
      v-else
      :can-undo="canUndo"
      :ideas="ideas"
      :layers="layers"
      :open="shown.open"
      :start="start"
      @more="moreIdeas"
      @select="select"
      @undo="undo"
      @wear="wear"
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

h1 rt {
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
  /* The reading stands above the line that the swatch, the kanji and the text share. */
  align-items: flex-end;
  gap: 0.5rem;

  /*
   * A fixed, single-line box that takes the room left by the title, so that naming a colour
   * never moves the header nor the cloth under it, whatever the window width.
   */
  overflow: hidden;
  flex: 1;
  align-self: flex-end;
  justify-content: flex-end;

  min-width: 0;
  height: 2.5rem;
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
    white-space: nowrap;
    color: #2b2b2b;

    /* A reading wider than the kanji must not push them apart. */
    ruby {
      ruby-align: center;
    }

    rt {
      ruby-align: space-around;
      font-size: 0.625rem;
      color: #5b5750;
    }
  }

  .text {
    overflow: hidden;
    min-width: 0;
    /* Hiding the overflow would cut the descenders at the line height of the box. */
    line-height: 1.5;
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
