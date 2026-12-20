import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import vueRouter from 'vue-router/vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.CI ? '/kasane/' : '/',
  // Vue DevTools injects its own UI: keep it out of tests (Storybook drops it in .storybook/main.ts).
  plugins: [vueRouter(), vue(), !process.env.VITEST && vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
