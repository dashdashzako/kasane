import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'

import KasaneView from './kasane-view.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color

const phone = () => ({
  template: '<div style="width: 390px; height: 844px; --container-height: 844px"><story /></div>',
})

const meta = {
  title: 'Components/KasaneView',
  component: KasaneView,
} satisfies Meta<typeof KasaneView>

export default meta

type Story = StoryObj<typeof meta>

export const Desktop: Story = {
  args: { layout: 'desktop', selected: color('akaneiro') },
}

export const Phone: Story = {
  args: { layout: 'phone', selected: color('akaneiro') },
  decorators: [phone],
}

export const PhoneSheetOpen: Story = {
  args: { layout: 'phone' },
  decorators: [phone],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show layer details' }))

    await expect(canvas.getByRole('heading', { level: 2, name: 'Your layering' })).toBeVisible()
  },
}

export const PhoneHarmonised: Story = {
  args: { layout: 'phone', selected: color('aiiro') },
  decorators: [phone],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Layer 2/ }))
    await userEvent.click(canvas.getByRole('button', { name: 'Put in layer 2' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Harmonise around layer 2' }))

    await expect(canvas.getByRole('img')).toHaveAccessibleName(
      'Kimono collar layering 褐返, 藍色, 舛花色, 天色',
    )
  },
}
