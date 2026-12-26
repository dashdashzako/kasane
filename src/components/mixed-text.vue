<script setup lang="ts">
import { computed } from 'vue'

const { text } = defineProps<{ text: string }>()

const JAPANESE = /([\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー・]+)/u

const parts = computed(() =>
  text
    .split(JAPANESE)
    .map((part) => ({ isJapanese: JAPANESE.test(part), part }))
    .filter(({ part }) => part),
)
</script>

<template>
  <span
    ><template v-for="({ isJapanese, part }, index) in parts" :key="index"
      ><span v-if="isJapanese" lang="ja">{{ part }}</span
      ><template v-else>{{ part }}</template></template
    ></span
  >
</template>
