import type { Preview } from '@storybook/vue3-vite'

import { setup } from '@storybook/vue3-vite'
import '@fontsource/zen-old-mincho'

import '../src/main.css'
import router from '../src/router'

setup((app) => {
  app.use(router)
})

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    a11y: {
      // Fail story tests on accessibility violations.
      test: 'error',
    },
  },
}

export default preview
