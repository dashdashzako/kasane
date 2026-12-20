<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import KasaneView from '@/components/kasane-view.vue'
import { defaultColor, findColorByHepburn } from '@/data/colors'

const route = useRoute()

const selected = computed(() => findColorByHepburn(route.params.hepburn) ?? defaultColor)
</script>

<template>
  <KasaneView :selected="selected" />
</template>
