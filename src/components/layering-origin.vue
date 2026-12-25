<script setup lang="ts">
import { computed } from 'vue'

import type { Origin } from '@/composables/use-layers'

const {
  origin,
  readonly = false,
  trying = false,
} = defineProps<{
  origin: Origin
  /** Hides the actions. */
  readonly?: boolean
  /** The layering is only being tried on. */
  trying?: boolean
}>()

const emit = defineEmits<{ restore: [] }>()

const status = computed(() => {
  if (trying) {
    return 'Trying it on'
  }

  const { changed, layering } = origin

  return changed ? `${changed} ${changed === 1 ? 'layer' : 'layers'} changed` : layering.gloss
})
</script>

<template>
  <div class="origin">
    <p>
      {{ origin.layering.kanji }} <span class="name">{{ origin.layering.name }}</span>
      <span class="status">{{ status }}</span>
    </p>
    <template v-if="!readonly && !trying">
      <button v-if="origin.changed" type="button" class="quiet" @click="emit('restore')">
        Restore
      </button>
      <router-link
        class="quiet"
        :to="{
          name: '/layerings/[id]',
          params: { id: origin.ref.id },
          query: { text: origin.ref.text },
        }"
        >Details</router-link
      >
    </template>
  </div>
</template>

<style scoped>
.origin {
  display: flex;
  align-items: center;
}

p {
  flex: 1;
  min-width: 0;
  margin: 0;
  line-height: 1.35;
}

.name {
  white-space: nowrap;
}

.status {
  display: block;
  font-size: 0.8125rem;
  color: #5b5750;
}

.quiet {
  padding: 0 0.375rem;
  font-size: 0.875rem;
  text-decoration: none;
}
</style>
