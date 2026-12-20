import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'

import LayeringPanel from './layering-panel.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const layers = [color('kokiiro'), color('kurenai')]

describe('<layering-panel>', () => {
  it('shows the selected colour and adds it as a layer', async () => {
    const { emitted, getByRole, getByText } = render(LayeringPanel, {
      props: { layers, selected: color('aiiro') },
    })

    expect(getByRole('heading', { level: 2, name: '藍色' })).not.toBeNull()
    expect(getByText('あいいろ · Aiiro')).not.toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Add layer' }))

    expect(emitted('add')).toEqual([[color('aiiro')]])
  })

  it('draws the layers and passes their actions on', async () => {
    const { emitted, getByRole } = render(LayeringPanel, { props: { layers } })

    expect(getByRole('img').getAttribute('aria-label')).toBe('Kimono collar layering 濃色, 紅')

    await fireEvent.click(getByRole('button', { name: 'Remove 紅' }))
    await fireEvent.click(getByRole('button', { name: 'Harmonise' }))
    await fireEvent.click(getByRole('button', { name: 'Clear' }))

    expect(emitted('remove')).toEqual([[color('kurenai')]])
    expect(emitted('harmonise')).toHaveLength(1)
    expect(emitted('clear')).toHaveLength(1)
  })

  it('has nothing to harmonise or clear without layers', () => {
    const { getByRole, queryByRole } = render(LayeringPanel, { props: { layers: [] } })

    expect(queryByRole('region', { name: 'Selected colour' })).toBeNull()
    expect((getByRole('button', { name: 'Harmonise' }) as HTMLButtonElement).disabled).toBe(true)
    expect((getByRole('button', { name: 'Clear' }) as HTMLButtonElement).disabled).toBe(true)
  })
})
