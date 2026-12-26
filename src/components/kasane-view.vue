<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { computed, nextTick, ref, useTemplateRef, watch, watchEffect } from 'vue'
import { useRouter } from 'vue-router'

import type { Color } from '@/data/colors'

import ColorCloth from '@/components/color-cloth.vue'
import FamilyTabs from '@/components/family-tabs.vue'
import LayeringDetails from '@/components/layering-details.vue'
import LayeringPanel from '@/components/layering-panel.vue'
import LayeringSeasons from '@/components/layering-seasons.vue'
import LayeringSheet from '@/components/layering-sheet.vue'
import VisuallyHidden from '@/components/visually-hidden.vue'
import { useBrowserCapabilities } from '@/composables/use-browser-capabilities'
import { type Dragged, useLayerDrag } from '@/composables/use-layer-drag'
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
  layering?: HistoricalLayering
  layout?: 'desktop' | 'phone'
  selected?: Color
  tab?: 'colours' | 'layerings'
  text?: string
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
const { leave, take } = useLayerDrag()

const family = ref<null | number>(null)

const router = useRouter()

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
  if (!isPhone.value) {
    looked.value = item
  }
}

watch([opened, () => tab], () => {
  looked.value = null
  tryColor(null)
  tryIdea(null)
})

const announcement = ref('')

const nameOf = (color?: Color | null) => (color ? romajiOf(color) : 'Empty')

const announceLayers = (action: string) => {
  announcement.value = `${action}: ${layers.value.map(nameOf).join(', ')}`
}

const announceLayer = (index: number) => {
  announcement.value = `${nameOf(layers.value[index])}, layer ${index + 1}`
}

const placeColor = (color: Color) => {
  place(color)
  announceLayer(shown.value.open)
}

const dropOn = (item: Dragged | null, index: number) => {
  if (item) {
    drop(item, index)
    announceLayer(index)
  }
}

const empty = (index: number) => {
  remove(index)
  announceLayer(index)
}

const clearLayers = () => {
  clear()
  announcement.value = 'All layers empty'
}

const undoStep = () => {
  if (canUndo.value) {
    undo()
    announceLayers('Undone')
  }
}

const redoStep = () => {
  if (canRedo.value) {
    redo()
    announceLayers('Redone')
  }
}

const wearIdea = (index: number) => {
  wear(index)
  announceLayers('Worn')
}

const wearHistorical = (of: LayeringRef) => {
  wearLayering(of)

  if (origin.value) {
    announcement.value = `${origin.value.layering.name} worn`
  }
}

const recolour = () => {
  if (opened.value && !isOpenedOrigin.value) {
    wearHistorical(opened.value)
  }

  void skipTo(LAYERING_ID, '/')
}

const restore = () => {
  if (origin.value) {
    wearHistorical(origin.value.ref)
  }
}

const worn = computed(() => layers.value.flatMap((color) => (color ? [color.hepburn] : [])))

const preview = (color: Color | null) => {
  if (!isPhone.value) {
    tryColor(color)
  }
}

const bands = computed(() =>
  family.value === null
    ? cloth
    : cloth.filter(({ hepburn }) => familyOf.get(hepburn) === family.value),
)

const clothArea = useTemplateRef('clothArea')

watch(
  family,
  () => {
    if (clothArea.value) {
      clothArea.value.scrollTop = 0
    }
  },
  { flush: 'post' },
)

const COLOURS_ID = 'colours'
const LAYERINGS_ID = 'layerings'
const LAYERING_ID = 'layering'

const shortcuts = computed(() => [
  { id: COLOURS_ID, label: 'colours', path: tab === 'colours' ? undefined : '/' },
  {
    id: LAYERINGS_ID,
    label: 'traditional layerings',
    path: tab === 'layerings' ? undefined : '/layerings',
  },
  ...(isPhone.value && layering ? [] : [{ id: LAYERING_ID, label: 'layering', path: undefined }]),
])

const skipTo = async (id: string, path?: string) => {
  if (path) {
    await router.push(path)
    await nextTick()
  }

  document.getElementById(id)?.focus()
}

watch([() => layering?.id, () => tab], async () => {
  await nextTick()

  const focused = document.activeElement

  if (focused === document.body || focused?.checkVisibility?.() === false) {
    document
      .getElementById(tab === 'layerings' ? LAYERINGS_ID : COLOURS_ID)
      ?.focus({ preventScroll: true })
  }
})

const { supportsAnimations } = useBrowserCapabilities()

let isFirstScroll = true

watchEffect(
  () => {
    const element = selected && document.getElementById(selected.hepburn)

    if (!element) {
      return
    }

    const behavior: ScrollOptions['behavior'] =
      supportsAnimations.value && !isFirstScroll ? 'smooth' : 'auto'

    element.scrollIntoView({ behavior, block: isFirstScroll ? 'center' : 'nearest' })
    isFirstScroll = false
  },
  { flush: 'post' },
)
</script>

<template>
  <div class="kasane" :class="{ phone: isPhone }" @dragover="leave">
    <VisuallyHidden class="announcement" role="status">{{ announcement }}</VisuallyHidden>
    <nav class="shortcuts" aria-label="Shortcuts">
      <a
        v-for="{ id, label, path } in shortcuts"
        :key="id"
        :href="path ?? `#${id}`"
        @click.prevent="skipTo(id, path)"
        >Skip to {{ label }}</a
      >
    </nav>
    <header>
      <h1 lang="ja">
        <ruby>襲<rp>(</rp><rt>かさね</rt><rp>)</rp></ruby>
      </h1>
      <p v-if="!isPhone" class="subtitle">Traditional Colors of Japan</p>
      <nav class="views" aria-label="Views">
        <router-link :aria-current="tab === 'colours' ? 'page' : undefined" to="/"
          >Colours</router-link
        >
        <router-link :aria-current="tab === 'layerings' ? 'page' : undefined" to="/layerings"
          ><span
            >Traditional
            <component :is="isPhone ? VisuallyHidden : 'span'">layerings</component></span
          ></router-link
        >
      </nav>
    </header>

    <template v-if="tab === 'layerings'">
      <LayeringDetails
        v-if="layering"
        :id="LAYERINGS_ID"
        class="cloth"
        :compact="isPhone"
        :layering="layering"
        :text="text"
        :worn="isOpenedWorn"
        @recolour="recolour"
        @wear="opened && wearHistorical(opened)"
      />
      <LayeringSeasons
        v-show="!layering"
        :id="layering ? undefined : LAYERINGS_ID"
        aria-label="Traditional layerings"
        role="region"
        tabindex="-1"
        class="cloth"
        :compact="isPhone"
        :current="seasonAt(today)"
        :origin="origin"
        @look="look"
        @wear="wearHistorical(refOf($event))"
      />
    </template>

    <FamilyTabs v-if="isPhone && tab === 'colours'" v-model="family" class="tabs" />

    <nav
      v-show="tab === 'colours'"
      :id="COLOURS_ID"
      ref="clothArea"
      tabindex="-1"
      class="cloth scrolling"
      aria-label="Colours"
    >
      <ColorCloth
        :colors="isPhone ? bands : cloth"
        :orientation="isPhone ? 'horizontal' : 'vertical'"
        :selected="selected?.hepburn"
        :worn="worn"
        @place="placeColor"
        @preview="preview"
      />
    </nav>

    <LayeringPanel
      v-if="!isPhone"
      :id="LAYERING_ID"
      class="panel"
      :can-clear="canClear"
      :can-redo="canRedo"
      :can-undo="canUndo"
      :ideas="ideas"
      :layers="layers"
      :readonly="tab === 'layerings'"
      :shown="shown"
      :start="start"
      @clear="clearLayers"
      @drop="dropOn(take(), $event)"
      @look="tryIdea"
      @more="moreIdeas"
      @move="(from, to) => dropOn({ index: from, kind: 'layer' }, to)"
      @redo="redoStep"
      @remove="empty"
      @restore="restore"
      @select="select"
      @undo="undoStep"
      @wear="wearIdea"
    />
    <LayeringSheet
      v-else-if="!layering"
      :id="LAYERING_ID"
      :can-clear="canClear"
      :can-undo="canUndo"
      :ideas="ideas"
      :layers="layers"
      :open="shown.open"
      :origin="origin"
      :readonly="tab === 'layerings'"
      :start="start"
      @clear="clearLayers"
      @more="moreIdeas"
      @move="(from, to) => dropOn({ index: from, kind: 'layer' }, to)"
      @restore="restore"
      @select="select"
      @undo="undoStep"
      @wear="wearIdea"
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
  overflow: clip;
}

.shortcuts {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  z-index: 2;

  display: flex;
  flex-direction: column;
  padding: 0.375rem;

  border-radius: 0.625rem;
  background-color: #2b2b2b;
  color: #f5f1e8;

  &:not(:focus-within) {
    clip-path: inset(50%);
  }

  a {
    padding: 0.5rem 0.75rem;

    border-radius: 0.375rem;
    color: inherit;

    &:focus-visible {
      outline-color: currentColor;
      outline-offset: -2px;
    }
  }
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

.cloth {
  grid-area: cloth;
  min-height: 0;

  &:focus-visible {
    outline-offset: -2px;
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
    flex: none;
    padding: 0.25rem 0.625rem 0.5rem;
  }

  .cloth {
    flex: 1;
  }

  .scrolling {
    position: relative;
    overflow-y: auto;
  }

  @media (max-height: 30rem) {
    overflow-y: auto;

    .cloth {
      min-height: min(15rem, 70dvh);
    }
  }
}
</style>
