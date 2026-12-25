<script setup lang="ts">
import { useTemplateRef } from 'vue'

import { texts } from '@/data/historical-layerings'

const heading = useTemplateRef('heading')

defineExpose({
  /** Brings the credits into view, for the link above the layerings. */
  show: () => {
    heading.value?.scrollIntoView({ block: 'start' })
    heading.value?.focus({ preventScroll: true })
  },
})
</script>

<template>
  <section class="sources" aria-labelledby="sources-title">
    <h2 id="sources-title" ref="heading" tabindex="-1">Sources</h2>
    <p>These layerings come from three Japanese court dress manuals.</p>
    <ul>
      <li v-for="text in texts" :key="text.id">
        <span class="title">{{ text.kanji }}</span>
        <span class="title">{{ text.title }}</span>
        <span>{{ text.author }}, {{ text.date }}.</span>
        <a :href="text.link.href" target="_blank" rel="noopener">{{ text.link.label }}</a>
        <span class="note">{{ text.note }}</span>
      </li>
    </ul>
    <p>
      The starting point was Anthony J. Bryant’s list,
      <a href="https://sengokudaimyo.com/garb/kasane-no-irome" target="_blank" rel="noopener"
        >Kasane no irome</a
      >, on Sengoku Daimyo.
    </p>
    <p>
      The manuals name colours, not shades. The colours that stand for them here, the English names
      and the match between their lunar calendar and ours are this site’s own reading.
    </p>
  </section>
</template>

<style scoped>
.sources {
  padding: 1.25rem 0 0.5rem;
  border-top: 1px solid #d8d1c2;

  font-size: 0.875rem;
  color: #5b5750;
}

h2 {
  margin: 0;

  font-size: 1.25rem;
  font-weight: 400;
  color: #2b2b2b;

  &:focus {
    outline: none;
  }
}

p {
  max-width: 44rem;
  margin: 0.25rem 0 0;
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: 0.875rem 1.5rem;

  margin: 0.75rem 0;
  padding: 0;

  list-style: none;
}

li {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.title {
  font-size: 1rem;
  color: #2b2b2b;
}

.note {
  font-size: 0.8125rem;
}

a {
  color: #2b2b2b;
  text-underline-offset: 0.2em;
}
</style>
