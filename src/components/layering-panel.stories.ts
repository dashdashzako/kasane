import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, fn } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'
import { layeringIdeas } from '@/data/layering-ideas'

import LayeringPanel from './layering-panel.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const layers = [color('kokiiro'), color('kurenai'), color("choushun'iro"), color('sekichikuiro')]
const ideas = layeringIdeas(color('kurenai'))

const meta = {
  title: 'Components/LayeringPanel',
  component: LayeringPanel,
  args: {
    canRedo: false,
    canClear: true,
    canUndo: false,
    ideas,
    layers,
    onDrop: fn(),
    onLook: fn(),
    onMore: fn(),
    onRedo: fn(),
    onRemove: fn(),
    onSelect: fn(),
    onUndo: fn(),
    onWear: fn(),
    shown: { layers, open: 1, origin: null, trying: null },
    start: color('kurenai'),
  },
  decorators: [
    () => ({
      template: '<div style="width: 26rem; height: 100dvh; display: grid"><story /></div>',
    }),
  ],
} satisfies Meta<typeof LayeringPanel>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Usuyou/ }))

    await expect(args.onWear).toHaveBeenCalledWith(1)
  },
}

export const TryingAnIdea: Story = {
  args: {
    canClear: true,
    canUndo: true,
    shown: { layers: ideas[1]?.layers ?? [], open: 0, origin: null, trying: 'idea' },
  },
}

const cleared = [color('kokiiro'), null, null, null]

export const EmptyLayer: Story = {
  args: {
    canClear: true,
    canUndo: true,
    ideas: [],
    layers: cleared,
    shown: { layers: cleared, open: 1, origin: null, trying: null },
    start: null,
  },
}
