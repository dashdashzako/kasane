import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, fn } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'

import LayerList from './layer-list.vue'

const layers = ['kokiiro', 'kurenai', "choushun'iro", 'sekichikuiro'].map(
  findColorByHepburn,
) as Color[]

const meta = {
  title: 'Components/LayerList',
  component: LayerList,
  args: { active: 1, anchor: layers[1], layers, onRemove: fn(), onSelect: fn() },
  decorators: [() => ({ template: '<div style="width: 22rem; padding: 1rem"><story /></div>' })],
} satisfies Meta<typeof LayerList>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Empty layer 2' }))
    await userEvent.click(canvas.getByRole('button', { name: /^Layer 4/ }))

    await expect(args.onRemove).toHaveBeenCalledWith(1)
    await expect(args.onSelect).toHaveBeenCalledWith(3)
  },
}

export const Compact: Story = {
  args: { compact: true },
}

export const WithEmptyLayers: Story = {
  args: { active: 2, layers: [layers[0] ?? null, layers[1] ?? null, null, null] },
}
