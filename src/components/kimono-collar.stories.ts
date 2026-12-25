import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'

import KimonoCollar from './kimono-collar.vue'

const colors = (...hepburns: string[]) => hepburns.map(findColorByHepburn) as Color[]

const meta = {
  title: 'Components/KimonoCollar',
  component: KimonoCollar,
  args: { layers: colors('kokiiro', 'kurenai', "choushun'iro", 'sekichikuiro') },
  decorators: [() => ({ template: '<div style="width: 22rem; padding: 1rem"><story /></div>' })],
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

export const OpenLayer: Story = {
  args: { open: 1 },
}

export const EmptyLayer: Story = {
  args: { layers: [...colors('kokiiro'), null, ...colors("choushun'iro"), null], open: 1 },
}

export const Empty: Story = {
  args: { layers: [null, null, null, null] },
}
