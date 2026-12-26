import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { useLayerDrag } from '@/composables/use-layer-drag'
import { type Color, findColorByHepburn } from '@/data/colors'
import { findLayering, robesOf } from '@/data/historical-layerings'

import LayerList from './layer-list.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const layers = [color('kokiiro'), color('kurenai'), null, null]

const notesOf = (container: Element) =>
  [...container.querySelectorAll('.names .muted:last-child')].map((note) =>
    note.textContent?.trim(),
  )

describe('<layer-list>', () => {
  it('lists the four layers, from the outside to the inside', () => {
    const { container, getAllByRole, getAllByText, getByText } = render(LayerList, {
      props: { layers, open: 0 },
    })

    expect(getAllByRole('listitem')).toHaveLength(4)
    expect(getAllByText('Empty')).toHaveLength(2)
    expect(getByText(/#D7003A/)).not.toBeNull()
    expect(notesOf(container)).toEqual(['Kokiiro · outside', 'Kurenai', '', 'inside'])
  })

  it('shows which layer is open and lets another one be opened', async () => {
    const { emitted, getByRole } = render(LayerList, { props: { layers, open: 1 } })

    expect(getByRole('button', { name: /^Layer 2/ }).getAttribute('aria-pressed')).toBe('true')
    expect(getByRole('button', { name: /^Layer 1/ }).getAttribute('aria-pressed')).toBe('false')

    await fireEvent.click(getByRole('button', { name: /^Layer 3/ }))

    expect(emitted('select')).toEqual([[2]])
  })

  it('says what is only being tried on', async () => {
    const { container, rerender } = render(LayerList, {
      props: { layers, open: 1, trying: 'colour' },
    })

    expect(notesOf(container)[1]).toBe('Kurenai · trying')
    expect(notesOf(container)[0]).toBe('Kokiiro · outside')

    await rerender({ trying: 'idea' })

    expect(notesOf(container)[0]).toBe('Kokiiro · trying')
  })

  it('empties a layer', async () => {
    const { emitted, getByRole, queryByRole } = render(LayerList, { props: { layers, open: 0 } })

    expect(queryByRole('button', { name: 'Empty layer 3' })).toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Empty layer 2' }))

    expect(emitted('remove')).toEqual([[1]])
  })

  it('moves any layer up and down, as far as it can go', async () => {
    const { emitted, getByRole } = render(LayerList, { props: { layers, open: 0 } })
    const button = (name: string) => getByRole('button', { name })

    expect(button('Move layer 1 up').getAttribute('aria-disabled')).toBe('true')

    await fireEvent.click(button('Move layer 1 up'))

    expect(emitted('move')).toBeUndefined()

    await fireEvent.click(button('Move layer 1 down'))

    await fireEvent.click(button('Move layer 3 up'))

    expect(emitted('move')).toEqual([
      [0, 1],
      [2, 1],
    ])
  })

  it('drags a layer onto another one', async () => {
    const { emitted, getAllByRole } = render(LayerList, { props: { layers, open: 0 } })
    const rows = getAllByRole('listitem')

    await fireEvent.dragStart(rows[1] as Element)
    await fireEvent.drop(rows[0] as Element)

    expect(emitted('drop')).toEqual([[0]])
    expect(useLayerDrag().take()).toEqual({ index: 1, kind: 'layer' })
  })

  it('shows where a dragged layer comes from and where it would go', async () => {
    const { container, getAllByRole } = render(LayerList, { props: { layers, open: 0 } })
    const rows = getAllByRole('listitem')
    const list = container.querySelector('.layers') as Element

    await fireEvent.dragStart(rows[1] as Element)

    expect(list.classList).toContain('receiving')
    expect(rows[1]?.classList).toContain('lifted')

    await fireEvent.dragOver(rows[2] as Element)

    expect(rows[1]?.classList).not.toContain('lifted')
    expect(rows[2]?.classList).toContain('over')

    await fireEvent.dragEnd(rows[1] as Element)

    expect(list.classList).not.toContain('receiving')
    expect(rows[2]?.classList).not.toContain('over')
  })

  it('keeps to kanji and hex codes when compact', () => {
    const { getAllByRole, getByText, queryByRole, queryByText } = render(LayerList, {
      props: { compact: true, layers, open: 0 },
    })

    expect(queryByRole('button', { name: /^Empty layer/ })).toBeNull()
    expect(queryByText(/Kurenai/)).toBeNull()
    expect(getByText(/#D7003A/)).not.toBeNull()
    expect(getAllByRole('listitem')[0]?.getAttribute('draggable')).toBe('false')
  })

  it('tells what the text says of each robe, unless its colour has changed', () => {
    const robes = robesOf(findLayering('hana-yamabuki')!.versions[0]!)
    const worn = robes.map((robe) => robe.color)
    const { container } = render(LayerList, {
      props: { layers: [color('aiiro'), ...worn.slice(1)], open: 0, robes },
    })

    expect(notesOf(container).slice(0, 2)).toEqual([
      'Aiiro · lined with 黄 · outside',
      'Anzuiro · for 淡朽葉 · lined with 黄',
    ])
    expect(notesOf(container)[5]).toBe('Tokiwairo · for 青 · unlined, next to the skin')
  })

  it('has nothing to act on when read-only, except the codes', () => {
    const { container, queryByRole } = render(LayerList, {
      props: { layers, open: 0, readonly: true },
    })

    expect(queryByRole('button', { name: /layer/i })).toBeNull()
    expect(container.querySelector('.open, [draggable="true"]')).toBeNull()
  })
})
