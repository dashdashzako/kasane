import type { StorybookConfig } from '@storybook/vue3-vite'
import type { PluginOption } from 'vite'

// vite-plugin-vue-devtools also adds the inspector, which annotates every component.
const isVueDevTools = (plugin: PluginOption) =>
  !!plugin &&
  'name' in plugin &&
  ['vite-plugin-vue-devtools', 'vite-plugin-vue-inspector'].some((name) =>
    plugin.name.startsWith(name),
  )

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
