import type { Preview } from '@storybook/vue3-vite'

import { setup } from '@storybook/vue3-vite'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/zen-old-mincho'

import '../src/main.css'
import router from '../src/router'

setup((app) => {
  app.use(router)
})

const preview: Preview = {
  // Layers are kept in localStorage: start every story from the default ones.
  beforeEach: () => {
    localStorage.clear()
  },
  parameters: {
    layout: 'fullscreen',
    a11y: {
      // Fail story tests on accessibility violations.
      test: 'error',
    },
  },
}

export default preview
