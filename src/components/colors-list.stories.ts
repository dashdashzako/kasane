import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import ColorsList from './colors-list.vue'

const meta = {
  title: 'Components/ColorsList',
  component: ColorsList,
  decorators: [
    () => ({
      template: '<nav aria-label="Colors" style="height: 100dvh; overflow: auto"><story /></nav>',
    }),
  ],
} satisfies Meta<typeof ColorsList>

export default meta

type Story = StoryObj<typeof meta>

export const Vertical: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '深緋' })).toBeVisible()
  },
}

export const OnDarkBackground: Story = {
  args: { contrastColor: '#16160E' },
  decorators: [() => ({ template: '<div style="background: #16160E"><story /></div>' })],
}
