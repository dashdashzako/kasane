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

  it('labels vertical stripes with their kanji and marks the selected one', () => {
    const { container, getByRole } = renderCloth({ selected: 'aiiro' })

    expect(container.querySelectorAll('.label')).toHaveLength(3)
    expect(getByRole('link', { name: '藍色 あいいろ' }).getAttribute('aria-current')).toBe('true')
    expect(getByRole('link', { name: '紅 くれない' }).hasAttribute('aria-current')).toBe(false)
  })

  it('opens the selected band, which can be added as a layer', async () => {
    const { container, emitted, getByRole, getByText } = renderCloth({
      orientation: 'horizontal',
      selected: 'aiiro',
    })

    expect(container.querySelectorAll('.label')).toHaveLength(0)
    expect(getByText(/あいいろ · Aiiro/)).not.toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Add layer' }))

    expect(emitted('add')).toEqual([[colors[1]]])
  })

  it('keeps every band closed without a selection', () => {
    const { queryByRole } = renderCloth({ orientation: 'horizontal' })

    expect(queryByRole('button', { name: 'Add layer' })).toBeNull()
  })
})
