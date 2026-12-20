import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'

import LayerList from './layer-list.vue'

const layers = ['kokiiro', 'kurenai'].map(findColorByHepburn) as Color[]

describe('<layer-list>', () => {
  it('lists each layer with its reading, romaji and hex code, and marks the anchor', () => {
    const { getAllByRole, getByText } = render(LayerList, {
      props: { layers, anchor: layers[1] },
    })

    expect(getAllByRole('listitem')).toHaveLength(2)
    expect(getByText(/くれない · Kurenai/)).not.toBeNull()
    expect(getByText('#D7003A').parentElement?.textContent).toContain('anchor')
    expect(getByText('#634950').parentElement?.textContent).not.toContain('anchor')
  })

  it('asks to remove a layer', async () => {
    const { emitted, getByRole } = render(LayerList, { props: { layers } })

    await fireEvent.click(getByRole('button', { name: 'Remove 紅' }))

    expect(emitted('remove')).toEqual([[layers[1]]])
  })

  it('keeps to names and hex codes when compact', () => {
    const { queryByRole, queryByText } = render(LayerList, { props: { layers, compact: true } })

    expect(queryByRole('button')).toBeNull()
    expect(queryByText(/Kurenai/)).toBeNull()
    expect(queryByText('#D7003A')).not.toBeNull()
  })

  it('says how to start when there is no layer', () => {
    const { getByRole } = render(LayerList, { props: { layers: [] } })

    expect(getByRole('listitem').textContent).toContain('No layer yet')
  })
})
