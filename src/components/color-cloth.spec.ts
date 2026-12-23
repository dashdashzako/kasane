import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { type Color, findColorByHepburn } from '@/data/colors'
import router from '@/router'

import ColorCloth from './color-cloth.vue'

const colors = ['kurenai', 'aiiro', 'shiro'].map(findColorByHepburn) as Color[]

const renderCloth = (props: Partial<InstanceType<typeof ColorCloth>['$props']> = {}) =>
  render(ColorCloth, { props: { colors, ...props }, global: { plugins: [router] } })

describe('<color-cloth>', () => {
  it('links every colour to its page, by kanji and reading', () => {
    const { getAllByRole, getByRole } = renderCloth()

    expect(getAllByRole('link')).toHaveLength(3)
    expect(getByRole('link', { name: '藍色 あいいろ' }).getAttribute('href')).toBe('#/color/aiiro')
    expect(document.getElementById('aiiro')).not.toBeNull()
  })

  it('groups stripes in one row per family and marks the selected one', () => {
    const { getAllByRole, getByRole } = renderCloth({ selected: 'aiiro' })

    expect(getAllByRole('group').map((group) => group.getAttribute('aria-label'))).toEqual([
      'Reds',
      'Blues',
      'Greys and neutrals',
    ])
    expect(getByRole('link', { name: '藍色 あいいろ' }).getAttribute('aria-current')).toBe('true')
    expect(getByRole('link', { name: '紅 くれない' }).hasAttribute('aria-current')).toBe(false)
  })

  it('previews the colour under the pointer or keyboard focus', async () => {
    const { container, emitted, getByRole } = renderCloth()
    const link = getByRole('link', { name: '藍色 あいいろ' })

    await fireEvent.pointerEnter(link.parentElement as Element)
    await fireEvent.pointerLeave(container.querySelector('.cloth') as Element)
    await fireEvent.focusIn(link)
    await fireEvent.focusOut(link)

    expect(emitted('preview')).toEqual([[colors[1]], [null], [colors[1]], [null]])
  })

  it('stacks named bands and opens the selected one, which can be put in a layer', async () => {
    const { emitted, getByRole, getByText, queryAllByRole } = renderCloth({
      layer: 3,
      orientation: 'horizontal',
      selected: 'aiiro',
    })

    expect(queryAllByRole('group')).toHaveLength(0)
    expect(getByRole('link', { name: '紅くれない' }).textContent).toContain('紅')
    expect(getByText('Aiiro')).not.toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Put in layer 3' }))

    expect(emitted('place')).toEqual([[colors[1]]])
  })

  it('keeps every band closed without a selection', () => {
    const { queryByRole } = renderCloth({ orientation: 'horizontal' })

    expect(queryByRole('button', { name: /Put in layer/ })).toBeNull()
  })
})
