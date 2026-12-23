import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'

import LayerList from './layer-list.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const layers = [color('kokiiro'), color('kurenai'), null, null]

describe('<layer-list>', () => {
  it('lists the four layers with reading, romaji and hex code, and marks the anchor', () => {
    const { getAllByRole, getAllByText, getByText } = render(LayerList, {
      props: { active: 0, anchor: color('kurenai'), layers },
    })

    expect(getAllByRole('listitem')).toHaveLength(4)
    expect(getByText(/くれない · Kurenai/)).not.toBeNull()
    expect(getByText('#D7003A').parentElement?.textContent).toContain('anchor')
    expect(getByText('#634950').parentElement?.textContent).not.toContain('anchor')
    expect(getAllByText('Empty')).toHaveLength(2)
  })

  it('shows which layer is active and lets another one be picked', async () => {
    const { emitted, getByRole } = render(LayerList, { props: { active: 1, layers } })

    expect(getByRole('button', { name: /^Layer 2/ }).getAttribute('aria-pressed')).toBe('true')
    expect(getByRole('button', { name: /^Layer 1/ }).getAttribute('aria-pressed')).toBe('false')

    await fireEvent.click(getByRole('button', { name: 'Layer 3,Empty' }))

    expect(emitted('select')).toEqual([[2]])
  })

  it('empties a layer', async () => {
    const { emitted, getByRole, queryByRole } = render(LayerList, { props: { layers } })

    expect(queryByRole('button', { name: 'Empty layer 3' })).toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Empty layer 2' }))

    expect(emitted('remove')).toEqual([[1]])
  })

  it('keeps to names and hex codes when compact', () => {
    const { queryByRole, queryByText } = render(LayerList, { props: { layers, compact: true } })

    expect(queryByRole('button', { name: /^Empty layer/ })).toBeNull()
    expect(queryByText(/Kurenai/)).toBeNull()
    expect(queryByText('#D7003A')).not.toBeNull()
  })
})
