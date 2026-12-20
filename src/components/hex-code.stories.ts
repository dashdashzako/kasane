import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import HexCode from './hex-code.vue'

const meta = {
  title: 'Components/HexCode',
  component: HexCode,
  args: { hexCode: '#B7282E' },
  decorators: [
    () => ({
      template: `<div style="--color: #B7282E; padding: 2rem; background: var(--color); color: #fff">
        <story />
      </div>`,
    }),
  ],
} satisfies Meta<typeof HexCode>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('button', { name: 'Copy #B7282E value to clipboard' }),
    ).toBeVisible()
  },
}

export const Focused: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    await expect(await canvas.findByRole('button')).toHaveFocus()
  },
}
