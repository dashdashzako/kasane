import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'

import KimonoCollar from './kimono-collar.vue'

const colors = (...hepburns: string[]) => hepburns.map(findColorByHepburn) as Color[]

const meta = {
  title: 'Components/KimonoCollar',
  component: KimonoCollar,
  args: { layers: colors('kokiiro', 'kurenai', "choushun'iro", 'sekichikuiro') },
  decorators: [
    () => ({ template: '<div style="width: 22rem; height: 15rem; padding: 1rem"><story /></div>' }),
  ],
} satisfies Meta<typeof KimonoCollar>

export default meta

type Story = StoryObj<typeof meta>

export const FourLayers: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img')).toHaveAccessibleName(
      'Kimono collar layering 濃色, 紅, 長春色, 石竹色',
    )
  },
}

export const Blues: Story = {
  args: { layers: colors('kachikaeshi', 'aiiro', 'masuhanairo', 'amairo') },
}

export const Small: Story = {
  args: { depth: 96, step: 16 },
  decorators: [() => ({ template: '<div style="width: 7.5rem; height: 8.75rem"><story /></div>' })],
}

export const Empty: Story = {
  args: { layers: [] },
}
