import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import { type Color, findColorByHepburn } from '@/data/colors'
import { findLayering } from '@/data/historical-layerings'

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

export const TryingAnIdea: Story = {
  args: { layout: 'desktop' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: /^Usuyou/ }))

    await expect(canvas.getByRole('img')).toHaveAccessibleName(/layering 紅, .+, 白$/)
  },
}

export const PhoneIdeaWorn: Story = {
  args: { layout: 'phone' },
  decorators: [phone],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Blues' }))
    await userEvent.click(canvas.getByRole('link', { name: /^藍色/ }))
    await userEvent.click(canvas.getByRole('button', { name: 'Usuyou 薄様' }))

    await expect(canvas.getByRole('img')).toHaveAccessibleName(/layering 藍色, .+, 白$/)
  },
}

const today = new Date(2026, 11, 25)

export const Layerings: Story = {
  args: { layout: 'desktop', tab: 'layerings', today },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^花山吹/ }))

    await expect(canvas.getByRole('link', { name: 'Details' })).toBeVisible()
  },
}

export const LayeringsSources: Story = {
  args: { layout: 'desktop', tab: 'layerings', today },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getAllByRole('link', { name: 'Sources' })[0]!)

    await expect(canvas.getByRole('heading', { name: 'Sources' })).toHaveFocus()
    await expect(canvasElement.querySelector('.kasane')?.scrollTop).toBe(0)
  },
}

export const LayeringsPhone: Story = {
  args: { layout: 'phone', tab: 'layerings', today },
  decorators: [phone],
}

export const LayeringDetails: Story = {
  args: {
    layering: findLayering('koubai-no-nioi'),
    layout: 'desktop',
    tab: 'layerings',
    text: 'nyokan',
    today,
  },
}

export const LayeringDetailsPhone: Story = {
  args: { layering: findLayering('hana-yamabuki'), layout: 'phone', tab: 'layerings', today },
  decorators: [phone],
}
