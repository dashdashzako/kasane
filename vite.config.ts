import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import vueRouter from 'vue-router/vite'

const srcFile = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  // Vue DevTools injects its own UI: keep it out of tests (Storybook drops it in .storybook/main.ts).
  plugins: [
    vueRouter({
      // One page for all addresses: opening a colour or a layering must not recreate the view,
      // which would lose the open layer, the undo history and the scroll position.
      beforeWriteFiles: (root) => {
        root.insert('/color/:hepburn', srcFile('pages/index.vue')).name = '/color/[hepburn]'
        root.insert('/layerings', srcFile('pages/index.vue')).name = '/layerings'
        root.insert('/layerings/:id', srcFile('pages/index.vue')).name = '/layerings/[id]'
      },
    }),
    vue(),
    !process.env.VITEST && vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': srcFile(''),
    },
  },
})
