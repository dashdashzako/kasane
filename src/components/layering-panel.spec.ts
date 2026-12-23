import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'

import LayeringPanel from './layering-panel.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const layers = [color('kokiiro'), color('kurenai'), null, null]
const empty = [null, null, null, null]

describe('<layering-panel>', () => {
  it('shows the selected colour and puts it in the active layer', async () => {
    const { emitted, getByRole, getByText } = render(LayeringPanel, {
      props: { active: 2, layers, selected: color('aiiro') },
    })

    expect(getByRole('heading', { level: 2, name: '藍色' })).not.toBeNull()
    expect(getByText('あいいろ · Aiiro')).not.toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Put in layer 3' }))

    expect(emitted('place')).toEqual([[color('aiiro')]])
  })

  it('draws the layers and passes their actions on', async () => {
    const { emitted, getByRole } = render(LayeringPanel, { props: { active: 1, layers } })

    expect(getByRole('img').getAttribute('aria-label')).toBe('Kimono collar layering 濃色, 紅')

    await fireEvent.click(getByRole('button', { name: /^Layer 3/ }))
    await fireEvent.click(getByRole('button', { name: 'Empty layer 2' }))
    await fireEvent.click(getByRole('button', { name: 'Harmonise around layer 2' }))
    await fireEvent.click(getByRole('button', { name: 'Clear' }))

    expect(emitted('select')).toEqual([[2]])
    expect(emitted('remove')).toEqual([[1]])
    expect(emitted('harmonise')).toHaveLength(1)
    expect(emitted('clear')).toHaveLength(1)
  })

  it('explains what harmonising does from the active layer', () => {
    const { getByText } = render(LayeringPanel, { props: { active: 1, layers } })

    expect(getByText(/Harmonise keeps 紅 in layer 2/)).not.toBeNull()
  })

  it('cannot harmonise from an empty layer', () => {
    const { getByRole, getByText } = render(LayeringPanel, { props: { active: 2, layers } })

    expect(getByText(/put one in layer 3 first/)).not.toBeNull()
    expect(
      (getByRole('button', { name: 'Harmonise around layer 3' }) as HTMLButtonElement).disabled,
    ).toBe(true)
  })

  it('has nothing to harmonise or clear without layers', () => {
    const { getByRole, queryByRole } = render(LayeringPanel, {
      props: { active: 0, layers: empty },
    })

    expect(queryByRole('region', { name: 'Selected colour' })).toBeNull()
    expect(
      (getByRole('button', { name: 'Harmonise around layer 1' }) as HTMLButtonElement).disabled,
    ).toBe(true)
    expect((getByRole('button', { name: 'Clear' }) as HTMLButtonElement).disabled).toBe(true)
  })
})
