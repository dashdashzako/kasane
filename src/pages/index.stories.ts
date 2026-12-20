import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import IndexPage from './index.vue'

const meta = {
  title: 'Pages/Index',
  component: IndexPage,
} satisfies Meta<typeof IndexPage>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('襲')
  },
}
