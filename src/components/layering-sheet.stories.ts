import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, fn } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'

import LayeringSheet from './layering-sheet.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color

const meta = {
  title: 'Components/LayeringSheet',
  component: LayeringSheet,
  args: {
    active: 1,
    anchor: color('kurenai'),
    layers: [color('kokiiro'), color('kurenai'), color("choushun'iro"), color('sekichikuiro')],
    onClear: fn(),
    onHarmonise: fn(),
    onRemove: fn(),
    onSelect: fn(),
  },
  decorators: [
    () => ({
      template: `<div style="position: relative; display: flex; flex-direction: column; justify-content: flex-end; width: 390px; height: 844px; background: #f5f1e8">
        <story />
      </div>`,
    }),
  ],
} satisfies Meta<typeof LayeringSheet>

export default meta

type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show layer details' }))

    await expect(canvas.getByRole('button', { name: 'Hide layer details' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    await expect(canvas.getByRole('button', { name: 'Empty layer 2' })).toBeVisible()
  },
}
