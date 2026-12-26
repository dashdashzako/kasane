import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { useLayerDrag } from '@/composables/use-layer-drag'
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
    expect(getByRole('link', { name: '藍色 あいいろ' }).getAttribute('href')).toBe('/color/aiiro')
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

    await fireEvent.pointerMove(link.parentElement as Element)
    await fireEvent.pointerLeave(container.querySelector('.cloth') as Element)
    await fireEvent.focusIn(link)
    await fireEvent.focusOut(link)

    expect(emitted('preview')).toEqual([[colors[1]], [null], [colors[1]], [null]])
  })

  it('names the colour under the pointer or keyboard focus in a tooltip', async () => {
    const { container, getByRole, queryByRole } = renderCloth({ selected: 'aiiro' })
    const link = getByRole('link', { name: '紅 くれない' })

    expect(getByRole('tooltip').textContent).toContain('Aiiro · #165E83')

    await fireEvent.pointerMove(link.parentElement as Element)

    expect(getByRole('tooltip').textContent).toContain('Kurenai · #D7003A')
    expect(link.getAttribute('aria-describedby')).toBe(getByRole('tooltip').id)

    await fireEvent.pointerLeave(container.querySelector('.cloth') as Element)

    expect(queryByRole('tooltip')).toBeNull()

    await fireEvent.focusIn(link)

    expect(getByRole('tooltip')).not.toBeNull()

    await fireEvent.dragStart(link)
    await fireEvent.dragEnd(link)

    expect(queryByRole('tooltip')).toBeNull()
  })

  it('closes the tooltip with Escape, until another colour is pointed', async () => {
    const { getByRole, queryByRole } = renderCloth()
    const link = getByRole('link', { name: '紅 くれない' })

    await fireEvent.focusIn(link)
    await fireEvent.keyDown(document, { key: 'Escape' })
    await fireEvent.pointerMove(link.parentElement as Element)

    expect(queryByRole('tooltip')).toBeNull()
    expect(link.hasAttribute('aria-describedby')).toBe(false)

    await fireEvent.focusIn(getByRole('link', { name: '藍色 あいいろ' }))

    expect(getByRole('tooltip')).not.toBeNull()

    await fireEvent.focusIn(link)

    expect(getByRole('tooltip').textContent).toContain('Kurenai')
  })

  it('says and marks which colours are worn', () => {
    const { container, getByRole } = renderCloth({ worn: ['aiiro'] })

    expect(getByRole('link', { name: '藍色 あいいろ, worn' })).not.toBeNull()
    expect(getByRole('link', { name: '紅 くれない' }).lang).toBe('ja')
    expect(container.querySelectorAll('.worn')).toHaveLength(1)
  })

  it('stacks named bands on phones', () => {
    const { getByRole, queryAllByRole } = renderCloth({
      orientation: 'horizontal',
      worn: ['kurenai'],
    })

    expect(queryAllByRole('group')).toHaveLength(0)
    expect(getByRole('link', { name: '紅くれないworn' })).not.toBeNull()
    expect(getByRole('link', { name: '藍色あいいろ' })).not.toBeNull()
  })

  it('puts the clicked colour in a layer, unless the click opens a tab or a window', async () => {
    const { emitted, getByRole } = renderCloth()
    const link = getByRole('link', { name: '藍色 あいいろ' })

    await fireEvent.click(link)
    await fireEvent.click(link, { ctrlKey: true })
    await fireEvent.click(link, { metaKey: true })
    await fireEvent.click(link, { shiftKey: true })

    expect(emitted('place')).toEqual([[colors[1]]])
  })

  it('lets a colour be dragged onto a layer', async () => {
    const { getByRole } = renderCloth()
    const link = getByRole('link', { name: '藍色 あいいろ' })
    const { take } = useLayerDrag()

    await fireEvent.dragStart(link)

    expect(take()).toEqual({ color: colors[1], kind: 'colour' })

    await fireEvent.dragStart(link)
    await fireEvent.dragEnd(link)

    expect(take()).toBeNull()
  })
})
