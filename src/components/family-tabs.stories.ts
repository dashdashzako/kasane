import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect } from 'storybook/test'
import { ref } from 'vue'

import FamilyTabs from './family-tabs.vue'

const meta = {
  title: 'Components/FamilyTabs',
  component: FamilyTabs,
  render: () => ({
    components: { FamilyTabs },
    setup: () => ({ family: ref<null | number>(null) }),
    template: '<div style="width: 390px; padding: 0.5rem"><FamilyTabs v-model="family" /></div>',
  }),
} satisfies Meta<typeof FamilyTabs>

export default meta

type Story = StoryObj<typeof meta>

export const AllColours: Story = {}

export const Blues: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Blues' }))

    await expect(canvas.getByRole('button', { name: 'Blues' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  },
}
