import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'

import VisuallyHidden from './visually-hidden.vue'

const meta = {
  title: 'Components/VisuallyHidden',
  component: VisuallyHidden,
  render: (args) => ({
    components: { VisuallyHidden },
    setup: () => ({ args }),
    template:
      '<p>Visible text <VisuallyHidden v-bind="args">read by screen readers</VisuallyHidden></p>',
  }),
} satisfies Meta<typeof VisuallyHidden>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('read by screen readers')).toBeInTheDocument()
  },
}
