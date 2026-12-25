import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { useLayerDrag } from '@/composables/use-layer-drag'
import { type Color, findColorByHepburn } from '@/data/colors'

import KimonoCollar from './kimono-collar.vue'

const layers = ['kokiiro', 'kurenai', 'shiro'].map(findColorByHepburn) as Color[]

const bandsOf = (container: Element) => [...container.querySelectorAll('.band')]

describe('<kimono-collar>', () => {
  it('names its layers, outer collar first', () => {
    const { getByRole } = render(KimonoCollar, { props: { layers } })

    expect(getByRole('img').getAttribute('aria-label')).toBe('Kimono collar layering 濃色, 紅, 白')
  })

  it('draws each inner layer as a band inside the outer ones', () => {
    const { container } = render(KimonoCollar, {
      props: { depth: 100, height: 120, layers, step: 20, width: 200 },
    })

    expect(bandsOf(container).map((band) => band.getAttribute('points'))).toEqual([
      '0,0 100,100 200,0 200,120 0,120',
      '0,0 100,100 200,0 180,0 100,80 20,0',
      '20,0 100,80 180,0 160,0 100,60 40,0',
    ])
  })

  it('lets the next layer show through an empty one', () => {
    const { container, getByRole } = render(KimonoCollar, {
      props: { layers: [layers[0] as Color, null, layers[2] as Color, null] },
    })

    expect(getByRole('img').getAttribute('aria-label')).toBe('Kimono collar layering 濃色, 白')
    expect(bandsOf(container).map((band) => band.getAttribute('fill'))).toEqual([
      '#634950',
      '#FFFFFF',
      '#FFFFFF',
      'transparent',
    ])
  })

  it('shows an empty collar without layers', () => {
    const { getByRole } = render(KimonoCollar, { props: { layers: [null, null] } })

    expect(getByRole('img').getAttribute('aria-label')).toBe('Empty kimono collar')
  })

  it('marks the open layer with a dot that reads on its colour', async () => {
    const { container, rerender } = render(KimonoCollar, {
      props: { depth: 100, height: 120, layers: [...layers, null], open: 0, step: 20 },
    })
    const mark = () => {
      const dot = container.querySelector('.mark')

      return [dot?.getAttribute('cy'), dot?.getAttribute('fill')]
    }

    expect(mark()).toEqual(['110', '#FFFFFF'])

    await rerender({ open: 2 })

    expect(mark()).toEqual(['70', '#000000'])

    await rerender({ open: 3 })

    expect(mark()).toEqual(['50', '#2b2b2b'])

    await rerender({ open: undefined })

    expect(container.querySelector('.mark')).toBeNull()
  })

  it('opens the clicked band and takes drops', async () => {
    const { container, emitted } = render(KimonoCollar, { props: { layers } })
    const bands = bandsOf(container)
    const { end } = useLayerDrag()

    await fireEvent.click(bands[2] as Element)
    await fireEvent.drop(bands[1] as Element)
    end()

    expect(emitted('select')).toEqual([[2]])
    expect(emitted('drop')).toEqual([[1]])
  })

  it('does not take drops when decorative', async () => {
    const { container } = render(KimonoCollar, { props: { decorative: true, layers } })
    const { end, over, start } = useLayerDrag()

    start(new Event('dragstart') as DragEvent, { index: 0, kind: 'layer' })
    await fireEvent.dragOver(bandsOf(container)[1] as Element)

    expect(over.value).toBeNull()

    end()
  })

  it('stays silent when decorative', () => {
    const { container, queryByRole } = render(KimonoCollar, { props: { decorative: true, layers } })

    expect(queryByRole('img')).toBeNull()
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('draws up to nine layers in the same room, with their linings', () => {
    const white = findColorByHepburn('shiro') as Color
    const red = findColorByHepburn('kurenai') as Color
    const { container } = render(KimonoCollar, {
      props: { layers: Array(9).fill(white), linings: [red, null, red] },
    })
    const bands = container.querySelectorAll('.band')

    expect(bands).toHaveLength(9)
    // The point of the innermost band is as high as with four layers.
    expect(bands[8]?.getAttribute('points')).toContain('180,48')
    expect(container.querySelectorAll('.lining')).toHaveLength(2)
  })
})
