import type { StorybookConfig } from '@storybook/vue3-vite'
import type { PluginOption } from 'vite'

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
  viteFinal: (config) => ({
    ...config,
    plugins: config.plugins?.flat().filter((plugin) => !isVueDevTools(plugin as PluginOption)),
  }),
}

export default config
