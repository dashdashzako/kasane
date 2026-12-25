<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import KasaneView from '@/components/kasane-view.vue'
import { defaultColor, findColorByHepburn } from '@/data/colors'

const route = useRoute()

/** The colour of `/color/:hepburn`, none on the home page. */
const selected = computed(() =>
  'hepburn' in route.params
    ? (findColorByHepburn(route.params.hepburn) ?? defaultColor)
    : undefined,
)
</script>

<template>
  <KasaneView :selected="selected" />
</template>
