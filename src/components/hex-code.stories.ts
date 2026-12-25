import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import HexCode from './hex-code.vue'

const meta = {
  title: 'Components/HexCode',
  component: HexCode,
  args: { hexCode: '#B7282E' },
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

export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(await canvas.findByRole('button'))
  },
}

export const Copied: Story = {
  args: { tipDuration: 60_000 },
  decorators: [() => ({ template: '<div style="padding: 2rem"><story /></div>' })],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button'))

    await expect(await canvas.findByText('Copied')).toBeVisible()
  },
}

export const Focused: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    await expect(await canvas.findByRole('button')).toHaveFocus()
  },
}
