import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import router from '@/router'

import IndexPage from './index.vue'

const at =
  (path: string): Story['beforeEach'] =>
  async () => {
    await router.replace(path)
  }

const meta = {
  title: 'Pages/Index',
  component: IndexPage,
} satisfies Meta<typeof IndexPage>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  beforeEach: at('/'),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('襲')
  },
}

export const LightColor: Story = {
  beforeEach: at('/color/sakurairo'),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('#FEF4F4')).toBeVisible()
  },
}

export const DarkColor: Story = {
  beforeEach: at('/color/aiiro'),
}

export const UnknownColor: Story = {
  beforeEach: at('/color/unknown'),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('#FFFFFF')).toBeVisible()
  },
}
