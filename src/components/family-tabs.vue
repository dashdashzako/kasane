<script setup lang="ts">
import { families } from '@/data/color-science'

const family = defineModel<null | number>({ default: null })

const options = [
  { kanji: '全', label: 'All colours', value: null },
  ...families.map(({ kanji, label }, value) => ({ kanji, label, value })),
]
</script>

<template>
  <div class="tabs" role="group" aria-label="Colour families">
    <button
      v-for="option in options"
      :key="option.kanji"
      type="button"
      :aria-label="option.label"
      :aria-pressed="family === option.value"
      @click="family = option.value"
    >
      <span lang="ja">{{ option.kanji }}</span>
    </button>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  justify-content: space-between;
  gap: 0.125rem;

  overflow-x: auto;
  scrollbar-width: none;
}

button {
  flex: 0 0 auto;
  min-width: 2.5rem;
  height: 2.5rem;
  padding: 0;

  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #2b2b2b;
  font: inherit;
  font-size: 1rem;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background-color: #e6e0d3;
  }

  &[aria-pressed='true'] {
    background-color: #2b2b2b;
    color: #f5f1e8;
  }
}
</style>
