import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, fn } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'

import LayeringPanel from './layering-panel.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const layers = [color('kokiiro'), color('kurenai'), color("choushun'iro"), color('sekichikuiro')]

const meta = {
  title: 'Components/LayeringPanel',
  component: LayeringPanel,
  args: {
    anchor: color('kurenai'),
    layers,
    onAdd: fn(),
    onClear: fn(),
    onHarmonise: fn(),
    onRemove: fn(),
  },
  decorators: [
    () => ({
      template: '<div style="width: 26rem; height: 100dvh; display: flex"><story /></div>',
    }),
  ],
} satisfies Meta<typeof LayeringPanel>

export default meta

type Story = StoryObj<typeof meta>

export const WithSelection: Story = {
  args: { selected: color('akaneiro') },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add layer' }))

    await expect(args.onAdd).toHaveBeenCalledWith(color('akaneiro'))
  },
}

export const WithoutSelection: Story = {}

export const Empty: Story = {
  args: { anchor: undefined, layers: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Harmonise' })).toBeDisabled()
  },
}
