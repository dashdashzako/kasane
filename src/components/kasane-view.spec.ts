import { fireEvent, render } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { type Color, colors, findColorByHepburn } from '@/data/colors'
import router from '@/router'
import { mockMatchMedia } from '@/test-setup'

import KasaneView from './kasane-view.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color

const renderView = (props: InstanceType<typeof KasaneView>['$props'] = {}) =>
  render(KasaneView, { props, global: { plugins: [router] } })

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

    await fireEvent.pointerEnter(
      getByRole('link', { name: '藍色 あいいろ' }).parentElement as Element,
    )

    expect(getByText(/あいいろ · Aiiro · #165E83/)).not.toBeNull()
  })

  it('puts the selected colour in the layer picked in the panel', async () => {
    const { getByRole } = renderView({ selected: color('aiiro') })

    await fireEvent.click(getByRole('button', { name: /^Layer 3/ }))
    await fireEvent.click(getByRole('button', { name: 'Put in layer 3' }))

    expect(getByRole('img').getAttribute('aria-label')).toBe(
      'Kimono collar layering 濃色, 紅, 藍色, 石竹色',
    )
  })

  it('stacks bands above a bottom sheet on phones, filtered by family', async () => {
    mockMatchMedia({ narrow: true })

    const { getAllByRole, getByRole } = renderView()

    expect(getByRole('button', { name: 'Show layer details' })).not.toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Blues' }))

    const links = getAllByRole('link')

    expect(links.length).toBeGreaterThan(0)
    expect(links.length).toBeLessThan(colors.length)
    expect(links.map(({ id }) => id)).toContain('aiiro')
  })

  it('can be forced into either layout', () => {
    mockMatchMedia({ narrow: true })

    expect(
      renderView({ layout: 'desktop' }).queryByRole('button', { name: 'Show layer details' }),
    ).toBeNull()
  })

  it('fills, harmonises, empties and clears layers from the sheet', async () => {
    const { getByRole } = renderView({ layout: 'phone', selected: color('aiiro') })
    const collar = () => getByRole('img').getAttribute('aria-label')

    await fireEvent.click(getByRole('button', { name: /^Layer 2/ }))
    await fireEvent.click(getByRole('button', { name: 'Put in layer 2' }))
    await fireEvent.click(getByRole('button', { name: 'Harmonise around layer 2' }))

    expect(collar()).toBe('Kimono collar layering 褐返, 藍色, 舛花色, 天色')

    await fireEvent.click(getByRole('button', { name: 'Show layer details' }))
    await fireEvent.click(getByRole('button', { name: 'Empty layer 4' }))

    expect(collar()).toBe('Kimono collar layering 褐返, 藍色, 舛花色')

    await fireEvent.click(getByRole('button', { name: 'Clear' }))

    expect(collar()).toBe('Empty kimono collar')
  })

  it('jumps to the selected colour on first load and animates later moves', async () => {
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
      [{ behavior: 'smooth', block: 'center' }],
    ])
  })

  it('does not scroll when the selected colour is filtered out', async () => {
    const { getByRole } = renderView({ layout: 'phone', selected: color('aiiro') })

    vi.mocked(Element.prototype.scrollIntoView).mockClear()
    await fireEvent.click(getByRole('button', { name: 'Reds' }))

    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled()
  })
})
