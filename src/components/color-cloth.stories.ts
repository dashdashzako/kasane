import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, fn } from 'storybook/test'

import { families, sortForCloth, traitsOf } from '@/data/color-science'
import { colors } from '@/data/colors'

import ColorCloth from './color-cloth.vue'

const cloth = sortForCloth(colors)
const blues = cloth.filter(({ hex }) => families[traitsOf(hex).family]?.key === 'ao')

const meta = {
  title: 'Components/ColorCloth',
  component: ColorCloth,
  args: { colors: cloth, onPlace: fn() },
  decorators: [
    () => ({ template: '<nav aria-label="Colours" style="height: 100dvh"><story /></nav>' }),
  ],
} satisfies Meta<typeof ColorCloth>

export default meta

type Story = StoryObj<typeof meta>

export const Vertical: Story = {
  args: { selected: 'akaneiro' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '茜色 あかねいろ' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  },
}

export const Horizontal: Story = {
  args: { colors: blues, layer: 2, orientation: 'horizontal', selected: 'aiiro' },
  decorators: [
    () => ({
      template: '<div style="width: 390px; height: 100dvh; overflow-y: auto"><story /></div>',
    }),
  ],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Put in layer 2' }))

    await expect(args.onPlace).toHaveBeenCalledOnce()
  },
}
