import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import vueRouter from 'vue-router/vite'

const srcFile = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url))

export default defineConfig({
  plugins: [
    vueRouter({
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
