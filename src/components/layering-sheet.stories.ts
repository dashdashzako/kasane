import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, fn } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'
import { layeringIdeas } from '@/data/layering-ideas'

import LayeringSheet from './layering-sheet.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color

const meta = {
  title: 'Components/LayeringSheet',
  component: LayeringSheet,
  args: {
    canClear: true,
    canUndo: true,
    ideas: layeringIdeas(color('kurenai')),
    layers: [color('kokiiro'), color('kurenai'), color("choushun'iro"), color('sekichikuiro')],
    onMore: fn(),
    onSelect: fn(),
    onUndo: fn(),
    onWear: fn(),
    open: 1,
    start: color('kurenai'),
  },
  decorators: [
    () => ({
      template: `<div style="display: flex; flex-direction: column; justify-content: flex-end; width: 390px; height: 25rem; background: #f5f1e8">
        <story />
      </div>`,
    }),
  ],
} satisfies Meta<typeof LayeringSheet>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const IdeasFolded: Story = {
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('button', { name: 'Ideas around 紅' })

    await userEvent.click(toggle)

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  },
}
