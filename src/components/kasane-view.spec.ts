import { fireEvent, render, within } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { type Color, colors, findColorByHepburn } from '@/data/colors'
import router from '@/router'
import { mockMatchMedia } from '@/test-setup'

import KasaneView from './kasane-view.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color

const renderView = (props: InstanceType<typeof KasaneView>['$props'] = {}) =>
  render(KasaneView, { props, global: { plugins: [router] } })

const collarOf = (getByRole: ReturnType<typeof renderView>['getByRole']) =>
  getByRole('img').getAttribute('aria-label')

describe('<kasane-view>', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('shows the whole cloth beside the layering panel on wide screens', () => {
    const { getAllByRole, getByRole, queryByRole } = renderView()

    expect(getByRole('heading', { level: 1 }).textContent).toContain('襲')
    expect(getAllByRole('link')).toHaveLength(colors.length)
    expect(getByRole('heading', { level: 2, name: 'Your layering' })).not.toBeNull()
    expect(queryByRole('group', { name: 'Colour families' })).toBeNull()
  })

  it('names the colour under the pointer in the header', async () => {
    const { getByRole, getByText } = renderView()

    await fireEvent.pointerMove(
      getByRole('link', { name: '藍色 あいいろ' }).parentElement as Element,
    )

    expect(getByText(/あいいろ · Aiiro · #165E83/)).not.toBeNull()
  })

  it('names the colour of the address until another one is hovered', async () => {
    const { container, getByRole, getByText } = renderView({ selected: color('akaneiro') })

    expect(getByText(/あかねいろ · Akaneiro · #B7282E/)).not.toBeNull()

    await fireEvent.pointerMove(
      getByRole('link', { name: '藍色 あいいろ' }).parentElement as Element,
    )

    expect(getByText(/あいいろ · Aiiro · #165E83/)).not.toBeNull()

    await fireEvent.pointerLeave(container.querySelector('.cloth .cloth') as Element)

    expect(getByText(/あかねいろ · Akaneiro · #B7282E/)).not.toBeNull()
  })

  it('leaves the layers alone when a colour is opened from its address', () => {
    const { getByRole } = renderView({ selected: color('aiiro') })

    expect(collarOf(getByRole)).toBe('Kimono collar layering 濃色, 紅, 長春色, 石竹色')
  })

  it('tries the hovered colour on the open layer, and keeps it on click', async () => {
    const { container, getByRole } = renderView()
    const link = getByRole('link', { name: '藍色 あいいろ' })
    const cloth = container.querySelector('.cloth .cloth') as Element

    await fireEvent.click(getByRole('button', { name: /^Layer 3/ }))
    await fireEvent.pointerMove(link.parentElement as Element)

    expect(collarOf(getByRole)).toBe('Kimono collar layering 濃色, 紅, 藍色, 石竹色')

    await fireEvent.pointerLeave(cloth)

    expect(collarOf(getByRole)).toBe('Kimono collar layering 濃色, 紅, 長春色, 石竹色')

    await fireEvent.click(link)

    expect(collarOf(getByRole)).toBe('Kimono collar layering 濃色, 紅, 藍色, 石竹色')
  })

  it('tries an idea on, wears it, then undoes and redoes it', async () => {
    const { getByRole } = renderView()
    const idea = getByRole('button', { name: /^Usuyou/ })
    const before = collarOf(getByRole)

    await fireEvent.pointerEnter(idea)
    const tried = collarOf(getByRole)

    expect(tried).toMatch(/layering 紅, .+, 白$/)

    await fireEvent.pointerLeave(idea)

    expect(collarOf(getByRole)).toBe(before)

    await fireEvent.click(idea)

    expect(collarOf(getByRole)).toBe(tried)

    await fireEvent.click(getByRole('button', { name: 'Undo' }))

    expect(collarOf(getByRole)).toBe(before)

    await fireEvent.click(getByRole('button', { name: 'Redo' }))

    expect(collarOf(getByRole)).toBe(tried)
  })

  it('drops a colour of the cloth on any layer', async () => {
    const { getAllByRole, getByRole } = renderView()

    await fireEvent.dragStart(getByRole('link', { name: '藍色 あいいろ' }))
    await fireEvent.drop(within(getByRole('complementary')).getAllByRole('listitem')[3] as Element)

    expect(getAllByRole('complementary')).toHaveLength(1)
    expect(collarOf(getByRole)).toBe('Kimono collar layering 濃色, 紅, 長春色, 藍色')
  })

  it('shows what a drop would give while a colour is held over a layer', async () => {
    const { getByRole, getByText } = renderView()
    const link = getByRole('link', { name: '藍色 あいいろ' })
    const row = within(getByRole('complementary')).getAllByRole('listitem')[3] as Element
    const before = collarOf(getByRole)

    await fireEvent.dragStart(link)

    expect(getByText('Drop it on a layer, below or on the collar.')).not.toBeNull()
    expect(collarOf(getByRole)).toBe(before)

    await fireEvent.dragOver(row)

    expect(collarOf(getByRole)).toBe('Kimono collar layering 濃色, 紅, 長春色, 藍色')

    await fireEvent.dragOver(getByRole('navigation', { name: 'Colours' }))

    expect(collarOf(getByRole)).toBe(before)

    await fireEvent.dragOver(row)
    await fireEvent.dragEnd(link)

    expect(collarOf(getByRole)).toBe(before)
  })

  it('stacks bands above the layers on phones, filtered by family', async () => {
    mockMatchMedia({ narrow: true })

    const { getAllByRole, getByRole } = renderView()

    expect(getByRole('region', { name: 'Your layering' })).not.toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Blues' }))

    const links = getAllByRole('link')

    expect(links.length).toBeGreaterThan(0)
    expect(links.length).toBeLessThan(colors.length)
    expect(links.map(({ id }) => id)).toContain('aiiro')
  })

  it('goes back to the top when another family is shown on phones', async () => {
    mockMatchMedia({ narrow: true })

    const { getByRole } = renderView()
    const cloth = getByRole('navigation', { name: 'Colours' })

    cloth.scrollTop = 300
    await fireEvent.click(getByRole('button', { name: 'Blues' }))

    expect(cloth.scrollTop).toBe(0)
  })

  it('can be forced into either layout', () => {
    mockMatchMedia({ narrow: true })

    expect(
      renderView({ layout: 'desktop' }).queryByRole('group', { name: 'Colour families' }),
    ).toBeNull()
  })

  it('puts the tapped colour in the open layer on phones, without trying it first', async () => {
    const { getByRole } = renderView({ layout: 'phone' })
    const link = getByRole('link', { name: /^藍色/ })

    await fireEvent.click(getByRole('button', { name: /^Layer 1/ }))
    await fireEvent.pointerMove(link.parentElement as Element)

    expect(collarOf(getByRole)).toBe('Kimono collar layering 濃色, 紅, 長春色, 石竹色')

    await fireEvent.click(link)

    expect(collarOf(getByRole)).toBe('Kimono collar layering 藍色, 紅, 長春色, 石竹色')

    await fireEvent.click(getByRole('button', { name: 'Undo' }))

    expect(collarOf(getByRole)).toBe('Kimono collar layering 濃色, 紅, 長春色, 石竹色')
  })

  it('jumps to the selected colour on first load and moves as little as possible later', async () => {
    mockMatchMedia({ reducedMotion: false })

    const { rerender } = renderView({ selected: color('akaneiro') })
    await rerender({ selected: color('karacha') })
    await flushPromises()

    const scrollIntoView = vi.mocked(Element.prototype.scrollIntoView)

    expect(scrollIntoView.mock.contexts).toEqual([
      document.getElementById('akaneiro'),
      document.getElementById('karacha'),
    ])
    expect(scrollIntoView.mock.calls).toEqual([
      [{ behavior: 'auto', block: 'center' }],
      [{ behavior: 'smooth', block: 'nearest' }],
    ])
  })

  it('does not scroll when the selected colour is filtered out', async () => {
    const { getByRole } = renderView({ layout: 'phone', selected: color('aiiro') })

    vi.mocked(Element.prototype.scrollIntoView).mockClear()
    await fireEvent.click(getByRole('button', { name: 'Reds' }))

    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled()
  })
})
