<script setup lang="ts">
defineProps<{ kind: 'redo' | 'undo' }>()

const labels = { redo: 'Redo', undo: 'Undo' }
</script>

<template>
  <button type="button" :class="kind" :aria-label="labels[kind]" :title="labels[kind]">
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M8 4L4 8l4 4M4 8h10.5a5.5 5.5 0 0 1 0 11H10"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
</template>

<style scoped>
button {
  display: grid;
  flex: none;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;

  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #5b5750;
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color: #e6e0d3;
    color: #111;
  }

  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
}

.redo svg {
  transform: scaleX(-1);
}
</style>
