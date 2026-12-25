import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, fn } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'
import { layeringIdeas } from '@/data/layering-ideas'

import LayeringIdeas from './layering-ideas.vue'

const start = findColorByHepburn('aiiro') as Color
const ideas = layeringIdeas(start)

const meta = {
  title: 'Components/LayeringIdeas',
  component: LayeringIdeas,
  args: { ideas, layers: ideas[0]?.layers ?? [], onLook: fn(), onMore: fn(), onWear: fn(), start },
  decorators: [() => ({ template: '<div style="width: 24.5rem; padding: 1rem"><story /></div>' })],
} satisfies Meta<typeof LayeringIdeas>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Contrast/ }))

    await expect(args.onWear).toHaveBeenCalledWith(4)
  },
}

export const Collapsible: Story = {
  args: { collapsible: true },
}

export const EmptyLayer: Story = {
  args: { ideas: [], start: null },
}
