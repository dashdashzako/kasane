<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { computed, ref, useTemplateRef, watch, watchEffect } from 'vue'
import { useRouter } from 'vue-router'

import type { Color } from '@/data/colors'

import ColorCloth from '@/components/color-cloth.vue'
import FamilyTabs from '@/components/family-tabs.vue'
import LayeringDetails from '@/components/layering-details.vue'
import LayeringPanel from '@/components/layering-panel.vue'
import LayeringSeasons from '@/components/layering-seasons.vue'
import LayeringSheet from '@/components/layering-sheet.vue'
import { useBrowserCapabilities } from '@/composables/use-browser-capabilities'
import { useLayerDrag } from '@/composables/use-layer-drag'
import { useLayers } from '@/composables/use-layers'
import { romajiOf, sortForCloth, traitsOf } from '@/data/color-science'
import { colors } from '@/data/colors'
import {
  type HistoricalLayering,
  type LayeringRef,
  seasonAt,
  versionOf,
} from '@/data/historical-layerings'

const {
  layering,
  layout,
  selected,
  tab = 'colours',
  text,
  today = new Date(),
} = defineProps<{
  /** The historical layering whose details are open. */
  layering?: HistoricalLayering
  /** Forces a layout; by default it follows the viewport width. */
  layout?: 'desktop' | 'phone'
  selected?: Color
  tab?: 'colours' | 'layerings'
  /** The text whose version of the layering is shown. */
  text?: string
  /** Tells which season comes first. */
  today?: Date
}>()

const cloth = sortForCloth(colors)
const familyOf = new Map(cloth.map((color) => [color.hepburn, traitsOf(color.hex).family]))

const isNarrowViewport = useMediaQuery('(max-width: 45rem)')
const isPhone = computed(() => (layout ? layout === 'phone' : isNarrowViewport.value))
const {
  canClear,
  canRedo,
  canUndo,
  clear,
  drop,
  ideas,
  layers,
  moreIdeas,
  origin,
  place,
  redo,
  remove,
  select,
  shown,
  start,
  tryColor,
  tryIdea,
  tryLayering,
  undo,
  wear,
  wearLayering,
} = useLayers()
const { dragged, leave, take } = useLayerDrag()

const family = ref<null | number>(null)
const previewed = ref<Color | null>(null)

const router = useRouter()

/** The layering under the pointer, on the page that lists them. */
const looked = ref<HistoricalLayering | null>(null)

const refOf = (item: HistoricalLayering, of?: string): LayeringRef => ({
  id: item.id,
  text: versionOf(item, of).text,
})

const opened = computed(() => (layering ? refOf(layering, text) : null))

const isOpenedOrigin = computed(
  () =>
    origin.value !== null &&
    origin.value.ref.id === opened.value?.id &&
    origin.value.ref.text === opened.value.text,
)
const isOpenedWorn = computed(() => isOpenedOrigin.value && origin.value?.changed === 0)

// The collar shows the layering whose details are open, or the one under the pointer. It is
// tried again when the layers change, as undoing puts what is tried aside.
watch(
  [opened, looked, layers, () => tab],
  () => {
    tryLayering(
      tab === 'layerings' ? (opened.value ?? (looked.value && refOf(looked.value))) : null,
    )
  },
  { immediate: true },
)

const look = (item: HistoricalLayering | null) => {
  // A finger does not hover: on phones, a tap wears the layering right away.
  if (!isPhone.value) {
    looked.value = item
  }
}

watch([opened, () => tab], () => {
  looked.value = null
  previewed.value = null
  tryColor(null)
  tryIdea(null)
})

const recolour = () => {
  if (opened.value && !isOpenedOrigin.value) {
    wearLayering(opened.value)
  }

  void router.push('/')
}

const restore = () => {
  if (origin.value) {
    wearLayering(origin.value.ref)
  }
}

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
      <p v-if="!isPhone" class="subtitle">Traditional Colors of Japan</p>
      <nav class="views" aria-label="Views">
        <router-link :aria-current="tab === 'colours' ? 'page' : undefined" to="/"
          >Colours</router-link
        >
        <router-link :aria-current="tab === 'layerings' ? 'page' : undefined" to="/layerings"
          >Layerings</router-link
        >
      </nav>
      <p v-if="!isPhone && !(tab === 'layerings' && layering)" class="hint">
        <template v-if="tab === 'layerings'">
          <template v-if="looked">
            <span class="kanji">{{ looked.kanji }}</span>
            <span class="text">{{ looked.name }} · {{ looked.gloss }}</span>
          </template>
          <span v-else class="text">Hover a layering to try it on, click to wear it</span>
        </template>
        <template v-else-if="named">
          <span class="swatch" :style="{ backgroundColor: named.hex }" />
          <span class="kanji">
            <ruby
              >{{ named.kanji }}<rp>(</rp><rt>{{ named.reading }}</rt
              ><rp>)</rp></ruby
            >
          </span>
          <span class="text"
            >{{ romajiOf(named) }} · <code>{{ named.hex }}</code></span
          >
        </template>
        <span v-else class="text"
          >Hover the cloth to try a colour on the open layer, click to keep it</span
        >
      </p>
    </header>

    <template v-if="tab === 'layerings'">
      <LayeringDetails
        v-if="layering"
        :key="layering.id"
        class="cloth"
        :compact="isPhone"
        :layering="layering"
        :text="text"
        :worn="isOpenedWorn"
        @recolour="recolour"
        @wear="opened && wearLayering(opened)"
      />
      <!-- Only hidden by the details, to come back to the same season. -->
      <LayeringSeasons
        v-show="!layering"
        class="cloth"
        :compact="isPhone"
        :current="seasonAt(today)"
        :origin="origin"
        @look="look"
        @wear="wearLayering(refOf($event))"
      />
    </template>

    <FamilyTabs v-if="isPhone && tab === 'colours'" v-model="family" class="tabs" />

    <nav v-show="tab === 'colours'" ref="clothArea" class="cloth scrolling" aria-label="Colours">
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
      :can-clear="canClear"
      :can-redo="canRedo"
      :can-undo="canUndo"
      :ideas="ideas"
      :layers="layers"
      :readonly="tab === 'layerings'"
      :shown="shown"
      :start="start"
      @clear="clear"
      @drop="drop(take(), $event)"
      @look="tryIdea"
      @more="moreIdeas"
      @redo="redo"
      @remove="remove"
      @restore="restore"
      @select="select"
      @undo="undo"
      @wear="wear"
    />
    <LayeringSheet
      v-else-if="!layering"
      :can-clear="canClear"
      :can-undo="canUndo"
      :ideas="ideas"
      :layers="layers"
      :open="shown.open"
      :origin="origin"
      :readonly="tab === 'layerings'"
      :start="start"
      @clear="clear"
      @more="moreIdeas"
      @restore="restore"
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
  grid-area: header;

  display: flex;
  flex-wrap: wrap;
  align-items: center;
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

.views {
  display: flex;
  gap: 0.25rem;
  margin-left: auto;

  a {
    display: flex;
    align-items: center;
    min-height: 2.75rem;
    padding: 0 0.75rem;

    border-radius: 0.625rem;
    color: inherit;
    font-size: 1.0625rem;
    text-decoration: none;

    &:hover {
      background-color: rgb(0 0 0 / 5%);
    }

    &[aria-current] {
      background-color: #e9e1cf;
    }
  }
}

.hint {
  display: flex;
  /* The reading stands above the line that the swatch, the kanji and the text share. */
  align-items: flex-end;
  gap: 0.5rem;

  /*
   * A fixed, single-line box, so that naming a colour never moves the header nor the cloth
   * under it, whatever the window width.
   */
  overflow: hidden;
  flex: 0 0 100%;

  min-width: 0;
  height: 2.5rem;
  margin: 0;
  line-height: 1;

  font-size: 0.8125rem;
  color: #5b5750;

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
  }

  .scrolling {
    overflow-y: auto;
  }
}
</style>
