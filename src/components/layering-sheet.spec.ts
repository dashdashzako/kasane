import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'
import { layeringIdeas } from '@/data/layering-ideas'

import LayeringSheet from './layering-sheet.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color

const props = {
  canUndo: true,
  ideas: layeringIdeas(color('kurenai')),
  layers: [color('kokiiro'), color('kurenai'), null, null],
  open: 1,
  start: color('kurenai'),
}

const mockHeight = (tall: boolean) => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    addEventListener: vi.fn(),
    matches: tall,
    removeEventListener: vi.fn(),
  }))
}

describe('<layering-sheet>', () => {
  it('shows the ideas from the start on tall screens', () => {
    mockHeight(true)

    const { getByRole } = render(LayeringSheet, { props })

    expect(getByRole('button', { name: 'Usuyou 薄様' })).not.toBeNull()
  })

  it('keeps the ideas folded on short screens until they are asked for', async () => {
    mockHeight(false)

    const { getByRole, queryByRole } = render(LayeringSheet, { props })

    expect(queryByRole('button', { name: 'Usuyou 薄様' })).toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Ideas around 紅' }))

    expect(getByRole('button', { name: 'Usuyou 薄様' })).not.toBeNull()
  })

  it('passes the actions on', async () => {
    mockHeight(true)

    const { container, emitted, getByRole } = render(LayeringSheet, { props })

    await fireEvent.click(getByRole('button', { name: /^Layer 4/ }))
    await fireEvent.click(container.querySelectorAll('.collar .band')[2] as Element)
    await fireEvent.click(getByRole('button', { name: 'Usuyou 薄様' }))
    await fireEvent.click(getByRole('button', { name: 'Other shades' }))
    await fireEvent.click(getByRole('button', { name: 'Undo' }))

    expect(emitted('select')).toEqual([[3], [2]])
    expect(emitted('wear')).toEqual([[1]])
    expect(emitted('more')).toHaveLength(1)
    expect(emitted('undo')).toHaveLength(1)
  })
})
