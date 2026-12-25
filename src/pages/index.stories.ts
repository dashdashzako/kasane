import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import router from '@/router'

import IndexPage from './index.vue'

const at = (path: string): Story['loaders'] => [
  async () => {
    await router.push(path)
  },
]

const meta = {
  title: 'Pages/Index',
  component: IndexPage,
} satisfies Meta<typeof IndexPage>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  loaders: at('/'),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('襲')
  },
}

export const LightColor: Story = {
  loaders: at('/color/sakurairo'),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('さくらいろ · Sakurairo · #FEF4F4')).toBeVisible()
  },
}

export const DarkColor: Story = {
  loaders: at('/color/aiiro'),
}

export const UnknownColor: Story = {
  loaders: at('/color/unknown'),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('しろ · Shiro · #FFFFFF')).toBeVisible()
  },
}
