import type { Meta, StoryObj } from '@storybook/vue3-vite'

import LayeringSources from './layering-sources.vue'

const meta = {
  title: 'Components/LayeringSources',
  component: LayeringSources,
  decorators: [() => ({ template: '<div style="padding: 1rem"><story /></div>' })],
} satisfies Meta<typeof LayeringSources>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
