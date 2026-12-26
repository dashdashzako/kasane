import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'
import { layeringIdeas } from '@/data/layering-ideas'

import LayeringPanel from './layering-panel.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const layers = [color('kokiiro'), color('kurenai'), null, null]
const tried = [color('kokiiro'), color('aiiro'), null, null]

const props = {
  canRedo: false,
  canUndo: true,
  ideas: layeringIdeas(color('kurenai')),
  layers,
  shown: { layers: tried, open: 1, origin: null, trying: 'colour' as const },
  start: color('kurenai'),
}

describe('<layering-panel>', () => {
  it('draws what is being tried on, with ideas around the colour that is worn', () => {
    const { getByRole, getByText } = render(LayeringPanel, { props })

    expect(getByRole('img').getAttribute('aria-label')).toBe('Kimono collar layering 濃色, 藍色')
    expect(getByText('Aiiro · trying')).not.toBeNull()
    expect(getByRole('heading', { level: 3, name: 'Ideas around 紅' })).not.toBeNull()
  })

  it('passes the actions on', async () => {
    const { container, emitted, getAllByRole, getByRole } = render(LayeringPanel, {
      props: { ...props, canRedo: true },
    })
    const idea = getByRole('button', { name: /^Quiet/ })

    await fireEvent.click(getByRole('button', { name: /^Layer 3/ }))
    await fireEvent.click(container.querySelectorAll('.collar .band')[3] as Element)
    await fireEvent.drop(getAllByRole('listitem')[0] as Element)
    await fireEvent.drop(container.querySelectorAll('.collar .band')[1] as Element)
    await fireEvent.click(getByRole('button', { name: 'Empty layer 2' }))
    await fireEvent.pointerEnter(idea)
    await fireEvent.click(idea)
    await fireEvent.click(getByRole('button', { name: 'Other shades' }))
    await fireEvent.click(getByRole('button', { name: 'Undo' }))
    await fireEvent.click(getByRole('button', { name: 'Redo' }))

    expect(emitted('select')).toEqual([[2], [3]])
    expect(emitted('drop')).toEqual([[0], [1]])
    expect(emitted('remove')).toEqual([[1]])
    expect(emitted('look')).toEqual([[5]])
    expect(emitted('wear')).toEqual([[5]])
    expect(emitted('more')).toHaveLength(1)
    expect(emitted('undo')).toHaveLength(1)
    expect(emitted('redo')).toHaveLength(1)
  })

  it('keeps the ideas in place while the pointer is on them, whatever they change', async () => {
    const worn = Array.from({ length: 7 }, () => color('kurenai'))
    const { container, getByRole, rerender } = render(LayeringPanel, {
      props: { ...props, layers: worn, shown: { ...props.shown, layers: worn } },
    })
    const ideas = getByRole('region', { name: /^Ideas/ })
    const rows = () =>
      container.querySelector<HTMLElement>('.list')?.style.getPropertyValue('--rows')

    await fireEvent.pointerEnter(ideas)
    await rerender({ shown: { ...props.shown, trying: 'idea' } })

    expect(rows()).toBe('7')

    await rerender({ layers, shown: { ...props.shown, layers, trying: null } })

    expect(rows()).toBe('7')

    await fireEvent.pointerLeave(ideas)

    expect(rows()).toBe('4')
  })

  it('only undoes and redoes what it can', () => {
    const { getByRole } = render(LayeringPanel, { props })

    expect((getByRole('button', { name: 'Undo' }) as HTMLButtonElement).disabled).toBe(false)
    expect((getByRole('button', { name: 'Redo' }) as HTMLButtonElement).disabled).toBe(true)
  })
})
