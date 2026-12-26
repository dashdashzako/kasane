<script setup lang="ts">
import { onMounted, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'

import SourceReference from '@/components/source-reference.vue'
import { bibliography } from '@/data/historical-layerings'

const heading = useTemplateRef('heading')

const route = useRoute()

const show = () => {
  heading.value?.scrollIntoView({ block: 'start' })
  heading.value?.focus({ preventScroll: true })
}

const showIfAddressed = () => {
  if (route.hash === '#sources') {
    show()
  }
}

// The router does not scroll to anchors by itself.
onMounted(showIfAddressed)
watch(() => route.hash, showIfAddressed, { flush: 'post' })

// For links to the address already open, which change nothing in it.
defineExpose({ show })
</script>

<template>
  <section class="sources" aria-labelledby="sources">
    <h2 id="sources" ref="heading" tabindex="-1">
      <router-link :to="{ name: '/layerings', hash: '#sources' }" @click="show"
        >Sources</router-link
      >
    </h2>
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

  a {
    color: inherit;
    text-decoration: none;
    text-underline-offset: 0.2em;

    &:hover {
      text-decoration: underline;
    }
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

li + li {
  margin-top: 0.75rem;
}
</style>
