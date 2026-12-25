<script setup lang="ts">
import { useClipboard } from '@vueuse/core'

const { hexCode, tipDuration = 1500 } = defineProps<{
  hexCode: string
  /** How long the tooltip tells that the code is copied, in milliseconds. */
  tipDuration?: number
}>()

const { copied, copy, isSupported } = useClipboard({ copiedDuring: tipDuration, source: hexCode })
</script>

<template>
  <span v-if="isSupported" class="hex-code">
    <button
      type="button"
      class="quiet"
      @click="copy(hexCode)"
      :aria-label="`Copy ${hexCode} value to clipboard`"
    >
      <code>{{ hexCode }}</code>
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          fill-rule="evenodd"
          d="M15 1.25h-4.056c-1.838 0-3.294 0-4.433.153c-1.172.158-2.121.49-2.87 1.238c-.748.749-1.08 1.698-1.238 2.87c-.153 1.14-.153 2.595-.153 4.433V16a3.75 3.75 0 0 0 3.166 3.705c.137.764.402 1.416.932 1.947c.602.602 1.36.86 2.26.982c.867.116 1.97.116 3.337.116h3.11c1.367 0 2.47 0 3.337-.116c.9-.122 1.658-.38 2.26-.982s.86-1.36.982-2.26c.116-.867.116-1.97.116-3.337v-5.11c0-1.367 0-2.47-.116-3.337c-.122-.9-.38-1.658-.982-2.26c-.531-.53-1.183-.795-1.947-.932A3.75 3.75 0 0 0 15 1.25m2.13 3.021A2.25 2.25 0 0 0 15 2.75h-4c-1.907 0-3.261.002-4.29.14c-1.005.135-1.585.389-2.008.812S4.025 4.705 3.89 5.71c-.138 1.029-.14 2.383-.14 4.29v6a2.25 2.25 0 0 0 1.521 2.13c-.021-.61-.021-1.3-.021-2.075v-5.11c0-1.367 0-2.47.117-3.337c.12-.9.38-1.658.981-2.26c.602-.602 1.36-.86 2.26-.981c.867-.117 1.97-.117 3.337-.117h3.11c.775 0 1.464 0 2.074.021M7.408 6.41c.277-.277.665-.457 1.4-.556c.754-.101 1.756-.103 3.191-.103h3c1.435 0 2.436.002 3.192.103c.734.099 1.122.28 1.399.556c.277.277.457.665.556 1.4c.101.754.103 1.756.103 3.191v5c0 1.435-.002 2.436-.103 3.192c-.099.734-.28 1.122-.556 1.399c-.277.277-.665.457-1.4.556c-.755.101-1.756.103-3.191.103h-3c-1.435 0-2.437-.002-3.192-.103c-.734-.099-1.122-.28-1.399-.556c-.277-.277-.457-.665-.556-1.4c-.101-.755-.103-1.756-.103-3.191v-5c0-1.435.002-2.437.103-3.192c.099-.734.28-1.122.556-1.399"
          clip-rule="evenodd"
        />
      </svg>
    </button>
    <!-- Always there, so that screen readers announce what appears in it. -->
    <span class="tip-area" role="status">
      <Transition><span v-if="copied" class="tip">Copied</span></Transition>
    </span>
  </span>
  <template v-else>
    <code>{{ hexCode }}</code>
  </template>
</template>

<style scoped>
.hex-code {
  position: relative;
  flex: none;
}

/* The text gives this one its width, so its background needs no margin on the sides. */
button {
  gap: 0.5rem;
  padding: 0 0.375rem;
  border-inline-width: 0;
}

.tip-area {
  position: absolute;
  bottom: 100%;
  left: 50%;
  z-index: 1;

  transform: translateX(-50%);
  pointer-events: none;
}

.tip {
  display: block;
  padding: 0.25rem 0.5rem;

  border-radius: 0.375rem;
  background-color: #2b2b2b;
  color: #f5f1e8;
  font-size: 0.75rem;
  line-height: 1.25;
  white-space: nowrap;

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;

    transform: translateX(-50%);
    border: 0.25rem solid transparent;
    border-top-color: #2b2b2b;
    border-bottom: 0;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .v-enter-active,
  .v-leave-active {
    transition: opacity 0.15s ease;
  }

  .v-enter-from,
  .v-leave-to {
    opacity: 0;
  }
}
</style>
