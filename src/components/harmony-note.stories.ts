import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { type Color, findColorByHepburn } from '@/data/colors'

import HarmonyNote from './harmony-note.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color

const meta = {
  title: 'Components/HarmonyNote',
  component: HarmonyNote,
  args: { active: 1, layers: [color('kokiiro'), color('kurenai'), null, null] },
  decorators: [() => ({ template: '<div style="width: 22rem; padding: 1rem"><story /></div>' })],
} satisfies Meta<typeof HarmonyNote>

export default meta

type Story = StoryObj<typeof meta>

export const FromAColour: Story = {}

export const FromAnEmptyLayer: Story = { args: { active: 2 } }
