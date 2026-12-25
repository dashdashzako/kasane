import type { Meta, StoryObj } from '@storybook/vue3-vite'

import HistoryButton from './history-button.vue'

const meta = {
  title: 'Components/HistoryButton',
  component: HistoryButton,
} satisfies Meta<typeof HistoryButton>

export default meta

type Story = StoryObj<typeof meta>

export const Undo: Story = { args: { kind: 'undo' } }

export const Redo: Story = { args: { kind: 'redo' } }
