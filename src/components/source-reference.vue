<script setup lang="ts">
import type { Reference } from '@/data/historical-layerings'

defineProps<{ reference: Reference }>()
</script>

<template>
  <span>
    <a v-if="reference.authorHref" :href="reference.authorHref" target="_blank" rel="noopener">{{
      reference.author
    }}</a>
    <template v-else>{{ reference.author }}.</template>
    {{ ' ' }}
    <template v-if="reference.page">“{{ reference.title }}.”</template>
    <template v-else>
      <cite>{{ reference.title }}</cite> <span lang="ja">{{ reference.titleKanji }}</span
      ><template v-if="reference.alias"
        >, also called <cite>{{ reference.alias.title }}</cite> {{ ' '
        }}<span lang="ja">{{ reference.alias.titleKanji }}</span></template
      >.
    </template>
    <template v-if="reference.date">{{ ` ${reference.date}. ` }}</template>
    {{ reference.location }}.
    <a :href="reference.href" target="_blank" rel="noopener">{{ reference.href }}</a
    >.
    <template v-if="reference.note">{{ reference.note }}</template>
  </span>
</template>

<style scoped>
a {
  color: #2b2b2b;
  text-underline-offset: 0.2em;
}
</style>
