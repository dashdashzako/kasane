import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import router from '@/router'

import ColorPage from './[hepburn].vue'

const meta = {
  title: 'Pages/Color',
  component: ColorPage,
} satisfies Meta<typeof ColorPage>

export default meta

type Story = StoryObj<typeof meta>

const withColor = (hepburn: string): Story['loaders'] => [
  async () => {
    await router.push({ name: '/color/[hepburn]', params: { hepburn } })
  },
]

export const LightColor: Story = {
  loaders: withColor('sakurairo'),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: '桜色' })).toBeVisible()
  },
}

export const DarkColor: Story = {
  loaders: withColor('aiiro'),
}

export const UnknownColor: Story = {
  loaders: withColor('unknown'),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: '白' })).toBeVisible()
  },
}
