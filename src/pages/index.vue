<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import KasaneView from '@/components/kasane-view.vue'
import { defaultColor, findColorByHepburn } from '@/data/colors'
import { findLayering } from '@/data/historical-layerings'

const route = useRoute()

const tab = computed(() => (String(route.name).startsWith('/layerings') ? 'layerings' : 'colours'))

const layering = computed(() => ('id' in route.params ? findLayering(route.params.id) : undefined))
const text = computed(() => (typeof route.query.text === 'string' ? route.query.text : undefined))

const selected = computed(() =>
  'hepburn' in route.params
    ? (findColorByHepburn(route.params.hepburn) ?? defaultColor)
    : undefined,
)
</script>

<template>
  <KasaneView :layering="layering" :selected="selected" :tab="tab" :text="text" />
</template>
