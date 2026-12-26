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
  args: { layers, onDrop: fn(), onRemove: fn(), onSelect: fn(), open: 1 },
  decorators: [() => ({ template: '<div style="width: 24.5rem; padding: 1rem"><story /></div>' })],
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

export const RowFocused: Story = {
  play: async ({ canvas, userEvent }) => {
    const down = canvas.getByRole('button', { name: 'Move layer 1 down' })
    const openDown = canvas.getByRole('button', { name: 'Move layer 2 down' })

    await expect(getComputedStyle(openDown.parentElement!).clipPath).toBe('none')

    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: /^Layer 1/ })).toHaveFocus()
    await expect(getComputedStyle(down.parentElement!).clipPath).toBe('none')
    await expect(getComputedStyle(openDown.parentElement!).clipPath).not.toBe('none')

    await userEvent.tab()
    await userEvent.tab()
    await expect(down).toHaveFocus()
  },
}

export const TryingAColour: Story = {
  args: { trying: 'colour' },
}

export const Compact: Story = {
  args: { compact: true },
  decorators: [() => ({ template: '<div style="width: 15.5rem; padding: 1rem"><story /></div>' })],
}

export const WithEmptyLayers: Story = {
  args: { layers: [layers[0] ?? null, layers[1] ?? null, null, null], open: 2 },
}
