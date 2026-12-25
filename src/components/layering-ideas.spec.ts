import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'
import { layeringIdeas } from '@/data/layering-ideas'

import LayeringIdeas from './layering-ideas.vue'

const start = findColorByHepburn('aiiro') as Color
const ideas = layeringIdeas(start)
const props = { ideas, layers: ideas[2]?.layers ?? [], start }

describe('<layering-ideas>', () => {
  it('lists the ideas with their rule, and marks the one worn', () => {
    const { getByRole } = render(LayeringIdeas, { props })

    expect(getByRole('region', { name: 'Ideas around 藍色' })).not.toBeNull()
    expect(
      getByRole('button', { name: /^Nioi 匂.*One hue, light to dark/ }).getAttribute(
        'aria-pressed',
      ),
    ).toBe('true')
    expect(getByRole('button', { name: /^Contrast/ }).getAttribute('aria-pressed')).toBe('false')
  })

  it('tries an idea on with the pointer or the keyboard, then wears it', async () => {
    const { emitted, getByRole } = render(LayeringIdeas, { props })
    const idea = getByRole('button', { name: /^Contrast/ })

    await fireEvent.pointerEnter(idea)
    await fireEvent.pointerLeave(idea)
    await fireEvent.focus(idea)
    await fireEvent.blur(idea)
    await fireEvent.click(idea)
    await fireEvent.click(getByRole('button', { name: 'Other shades' }))

    expect(emitted('look')).toEqual([[4], [null], [4], [null]])
    expect(emitted('wear')).toEqual([[4]])
    expect(emitted('more')).toHaveLength(1)
  })

  it('asks for a colour first when the layer is empty', () => {
    const { getByText, queryByRole } = render(LayeringIdeas, {
      props: { ...props, collapsible: true, ideas: [], start: null },
    })

    expect(getByText('Pick a colour for this layer to see ideas around it.')).not.toBeNull()
    expect(queryByRole('button')).toBeNull()
  })

  it('opens and closes when collapsible', async () => {
    const { getByRole, queryByRole } = render(LayeringIdeas, {
      props: { ...props, collapsible: true },
    })
    const toggle = getByRole('button', { name: 'Ideas around 藍色' })

    expect(toggle.getAttribute('aria-expanded')).toBe('true')

    await fireEvent.click(toggle)

    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(queryByRole('button', { name: /^Contrast/ })).toBeNull()
    expect(queryByRole('button', { name: 'Other shades' })).toBeNull()
  })
})
