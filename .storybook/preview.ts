import type { Preview } from '@storybook/vue3-vite'

import { setup } from '@storybook/vue3-vite'
import '@fontsource/zen-old-mincho'

import '../src/main.css'
import router from '../src/router'

setup((app) => {
  app.use(router)
})

const preview: Preview = {
  beforeEach: () => {
    localStorage.clear()
  },
  parameters: {
    layout: 'fullscreen',
    a11y: {
      test: 'error',
    },
  },
}

export default preview
