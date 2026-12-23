import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'

import KimonoCollar from './kimono-collar.vue'

const layers = ['kokiiro', 'kurenai', 'shiro'].map(findColorByHepburn) as Color[]

describe('<kimono-collar>', () => {
  it('names its layers, outer collar first', () => {
    const { getByRole } = render(KimonoCollar, { props: { layers } })

    expect(getByRole('img').getAttribute('aria-label')).toBe('Kimono collar layering 濃色, 紅, 白')
  })

  it('shifts each inner layer up by one step, behind the outer ones', () => {
    const { container } = render(KimonoCollar, { props: { layers, step: 20, depth: 100 } })
    const shapes = [...container.querySelectorAll<HTMLElement>('.layer')]

    expect(shapes.map(({ style }) => style.transform)).toEqual([
      'translateY(0px)',
      'translateY(-20px)',
      'translateY(-40px)',
    ])
    expect(shapes.map(({ style }) => style.zIndex)).toEqual(['3', '2', '1'])
    expect(container.querySelector<HTMLElement>('.collar')?.style.getPropertyValue('--depth')).toBe(
      '100px',
    )
  })

  it('keeps each layer at its place when one is empty', () => {
    const { container, getByRole } = render(KimonoCollar, {
      props: { layers: [layers[0] as Color, null, layers[2] as Color, null], step: 20 },
    })
    const shapes = [...container.querySelectorAll<HTMLElement>('.layer')]

    expect(getByRole('img').getAttribute('aria-label')).toBe('Kimono collar layering 濃色, 白')
    expect(shapes.map(({ style }) => style.transform)).toEqual([
      'translateY(0px)',
      'translateY(-40px)',
    ])
  })

  it('shows an empty collar without layers', () => {
    const { getByRole } = render(KimonoCollar, { props: { layers: [] } })

    expect(getByRole('img').getAttribute('aria-label')).toBe('Empty kimono collar')
  })
})
