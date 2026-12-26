<script setup lang="ts">
import { useTemplateRef } from 'vue'

import SourceReference from '@/components/source-reference.vue'
import { bibliography } from '@/data/historical-layerings'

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
      <li v-for="reference in bibliography" :key="reference.href">
        <SourceReference :reference="reference" />
      </li>
    </ul>
    <p>
      The manuals name colours, not shades. The colours that stand for them here, the English names
      and the match between their lunar calendar and the Gregorian one are this site’s own reading.
      Links accessed on 26 December 2026.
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
  max-width: 44rem;
  margin: 0.75rem 0;
  padding: 0;

  list-style: none;
}

/* A hanging indent, as in a bibliography: the authors stand out in the margin. */
li {
  padding-left: 2rem;
  text-indent: -2rem;

  + li {
    margin-top: 0.5rem;
  }
}
</style>
