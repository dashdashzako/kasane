import type { StorybookConfig } from '@storybook/vue3-vite'
import type { PluginOption } from 'vite'

const isVueDevTools = (plugin: PluginOption) =>
  !!plugin && 'name' in plugin && plugin.name.startsWith('vite-plugin-vue-devtools')

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: '@storybook/vue3-vite',
  // Vue DevTools injects its own UI into the page: keep it out of stories and screenshots.
  viteFinal: (config) => ({
    ...config,
    plugins: config.plugins?.flat().filter((plugin) => !isVueDevTools(plugin as PluginOption)),
  }),
}

export default config
