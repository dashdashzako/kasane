import { fireEvent, render, within } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { type Color, colors, findColorByHepburn } from '@/data/colors'
import { findLayering } from '@/data/historical-layerings'
import router from '@/router'
import { mockMatchMedia } from '@/test-setup'

import KasaneView from './kasane-view.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color

const renderView = (props: InstanceType<typeof KasaneView>['$props'] = {}) => {
  const result = render(KasaneView, { props, global: { plugins: [router] } })

  return {
    ...result,
    panel: within(result.container.querySelector('aside, .sheet') as HTMLElement),
  }
}

const linkTo = (hepburn: string) => document.getElementById(hepburn) as HTMLElement

const collarOf = (panel: ReturnType<typeof renderView>['panel']) =>
  panel.getByRole('img').getAttribute('aria-label')

const tipOf = (container: Element) => container.querySelector('[role=tooltip]')?.textContent

describe('<kasane-view>', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('shows the whole cloth beside the layering panel on wide screens', () => {
    const { getAllByRole, getByRole, queryByRole } = renderView()

    expect(getByRole('heading', { level: 1 }).textContent).toContain('襲')
    expect(getAllByRole('link')).toHaveLength(colors.length + 5)
    expect(getByRole('heading', { level: 2, name: 'Layering' })).not.toBeNull()
    expect(queryByRole('group', { name: 'Colour families' })).toBeNull()
  })

  it.each(['desktop', 'phone'] as const)('starts with shortcuts on a %s', async (layout) => {
    const { getAllByRole, getByRole } = renderView({ layout })
    const shortcuts = getAllByRole('link').slice(0, 3)

    expect(shortcuts.map((link) => link.textContent)).toEqual([
      'Skip to colours',
      'Skip to traditional layerings',
      'Skip to layering',
    ])

    await fireEvent.click(shortcuts[0] as HTMLElement)

    expect(document.activeElement).toBe(getByRole('navigation', { name: 'Colours' }))

    await fireEvent.click(shortcuts[2] as HTMLElement)

    expect(document.activeElement?.contains(getByRole('heading', { name: 'Layering' }))).toBe(true)
  })

  it('names the colour under the pointer', async () => {
    const { container } = renderView()

    await fireEvent.pointerMove(linkTo('aiiro').parentElement as Element)

    expect(tipOf(container)).toContain('Aiiro · #165E83')
  })

  it('names the colour of the address until another one is hovered', async () => {
    const { container } = renderView({ selected: color('akaneiro') })

    expect(tipOf(container)).toContain('Akaneiro · #B7282E')

    await fireEvent.pointerMove(linkTo('aiiro').parentElement as Element)

    expect(tipOf(container)).toContain('Aiiro · #165E83')

    await fireEvent.pointerLeave(container.querySelector('.cloth .cloth') as Element)

    expect(tipOf(container)).toBeUndefined()
  })

  it('leaves the layers alone when a colour is opened from its address', () => {
    const { panel } = renderView({ selected: color('aiiro') })

    expect(collarOf(panel)).toBe('Kimono collar layering 濃色, 紅, 長春色, 石竹色')
  })

  it('tries the hovered colour on the open layer, and keeps it on click', async () => {
    const { container, panel } = renderView()
    const link = linkTo('aiiro')
    const cloth = container.querySelector('.cloth .cloth') as Element

    await fireEvent.click(panel.getByRole('button', { name: /^Layer 3/ }))
    await fireEvent.pointerMove(link.parentElement as Element)

    expect(collarOf(panel)).toBe('Kimono collar layering 濃色, 紅, 藍色, 石竹色')

    await fireEvent.pointerLeave(cloth)

    expect(collarOf(panel)).toBe('Kimono collar layering 濃色, 紅, 長春色, 石竹色')

    await fireEvent.click(link)

    expect(collarOf(panel)).toBe('Kimono collar layering 濃色, 紅, 藍色, 石竹色')
  })

  it('tries an idea on, wears it, then undoes and redoes it', async () => {
    const { panel } = renderView()
    const idea = panel.getByRole('button', { name: /^Usuyou/ })
    const before = collarOf(panel)

    await fireEvent.pointerEnter(idea)
    const tried = collarOf(panel)

    expect(tried).toMatch(/layering 紅, .+, 白$/)

    await fireEvent.pointerLeave(idea)

    expect(collarOf(panel)).toBe(before)

    await fireEvent.click(idea)

    expect(collarOf(panel)).toBe(tried)

    await fireEvent.click(panel.getByRole('button', { name: 'Undo' }))

    expect(collarOf(panel)).toBe(before)

    await fireEvent.click(panel.getByRole('button', { name: 'Redo' }))

    expect(collarOf(panel)).toBe(tried)
  })

  it('drops a colour of the cloth on any layer', async () => {
    const { getAllByRole, panel } = renderView()

    await fireEvent.dragStart(linkTo('aiiro'))
    await fireEvent.drop(panel.getAllByRole('listitem')[3] as Element)

    expect(getAllByRole('complementary')).toHaveLength(1)
    expect(collarOf(panel)).toBe('Kimono collar layering 濃色, 紅, 長春色, 藍色')
  })

  it('shows what a drop would give while a colour is held over a layer', async () => {
    const { getByRole, getByText, panel } = renderView()
    const link = linkTo('aiiro')
    const row = panel.getAllByRole('listitem')[3] as Element
    const before = collarOf(panel)

    await fireEvent.dragStart(link)

    expect(getByText('Drop it on a layer, below or on the collar.')).not.toBeNull()
    expect(collarOf(panel)).toBe(before)

    await fireEvent.dragOver(row)

    expect(collarOf(panel)).toBe('Kimono collar layering 濃色, 紅, 長春色, 藍色')

    await fireEvent.dragOver(getByRole('navigation', { name: 'Colours' }))

    expect(collarOf(panel)).toBe(before)

    await fireEvent.dragOver(row)
    await fireEvent.dragEnd(link)

    expect(collarOf(panel)).toBe(before)
  })

  it('stacks bands above the layers on phones, filtered by family', async () => {
    mockMatchMedia({ narrow: true })

    const { getAllByRole, getByRole } = renderView()

    expect(getByRole('region', { name: 'Layering' })).not.toBeNull()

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

  it('announces every change of the layers', async () => {
    const { container, panel } = renderView()
    const said = () => container.querySelector('.announcement')?.textContent
    const press = async (name: RegExp | string) => {
      await fireEvent.click(panel.getByRole('button', { name }))

      return said()
    }

    expect(said()).toBe('')

    await fireEvent.click(linkTo('aiiro'))

    expect(said()).toBe('Aiiro, layer 2')
    expect(await press('Move layer 2 up')).toBe('Aiiro, layer 1')
    expect(document.activeElement).toBe(panel.getByRole('button', { name: 'Move layer 1 up' }))
    expect(await press('Empty layer 1')).toBe('Empty, layer 1')
    expect(await press('Undo')).toBe("Undone: Aiiro, Kokiiro, Choushun'iro, Sekichikuiro")
    expect(await press('Redo')).toBe("Redone: Empty, Kokiiro, Choushun'iro, Sekichikuiro")

    await press(/^Layer 2/)

    expect(await press(/^Usuyou/)).toMatch(/^Worn: .+, Shiro$/)
    expect(await press('Clear')).toBe('All layers empty')
  })

  it('can be forced into either layout', () => {
    mockMatchMedia({ narrow: true })

    expect(
      renderView({ layout: 'desktop' }).queryByRole('group', { name: 'Colour families' }),
    ).toBeNull()
  })

  it('puts the tapped colour in the open layer on phones, without trying it first', async () => {
    const { panel } = renderView({ layout: 'phone' })
    const link = linkTo('aiiro')

    await fireEvent.click(panel.getByRole('button', { name: /^Layer 1/ }))
    await fireEvent.pointerMove(link.parentElement as Element)

    expect(collarOf(panel)).toBe('Kimono collar layering 濃色, 紅, 長春色, 石竹色')

    await fireEvent.click(link)

    expect(collarOf(panel)).toBe('Kimono collar layering 藍色, 紅, 長春色, 石竹色')

    await fireEvent.click(panel.getByRole('button', { name: 'Undo' }))

    expect(collarOf(panel)).toBe('Kimono collar layering 濃色, 紅, 長春色, 石竹色')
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

  describe('with the historical layerings', () => {
    const today = new Date(2026, 11, 25)
    const YAMABUKI = 'Kimono collar layering 杏色, 杏色, 杏色, 杏色, 杏色, 常磐色'

    it('tries the hovered layering, wears it on click, and restores it once changed', async () => {
      const { getByRole, panel, rerender } = renderView({ tab: 'layerings', today })
      const tile = getByRole('button', { name: /^花山吹/ })
      const before = collarOf(panel)

      expect(panel.getByText(/Hover a layering/)).not.toBeNull()

      await fireEvent.pointerEnter(tile)

      expect(panel.getByText('Kerria in flower · trying it on')).not.toBeNull()
      expect(collarOf(panel)).toBe(YAMABUKI)

      await fireEvent.pointerLeave(tile)

      expect(collarOf(panel)).toBe(before)

      await fireEvent.click(tile)

      expect(collarOf(panel)).toBe(YAMABUKI)
      expect(panel.queryByText('Hana yamabuki worn')).toBeNull()
      expect(getByRole('status').textContent).toBe('Hana yamabuki worn')
      expect(tile.getAttribute('aria-pressed')).toBe('true')

      await rerender({ tab: 'colours' })
      await fireEvent.click(linkTo('aiiro'))

      expect(panel.getByText('1 layer changed')).not.toBeNull()

      await fireEvent.click(panel.getByRole('button', { name: 'Restore' }))

      expect(collarOf(panel)).toBe(YAMABUKI)
    })

    it.each(['desktop', 'phone'] as const)('is taken off with Clear on %s', async (layout) => {
      const { getByRole, panel, rerender } = renderView({ layout, tab: 'layerings', today })

      await fireEvent.click(getByRole('button', { name: /^花山吹/ }))

      expect(panel.queryByRole('button', { name: 'Clear' })).toBeNull()

      await rerender({ tab: 'colours' })
      await fireEvent.click(panel.getByRole('button', { name: 'Clear' }))

      expect(collarOf(panel)).toBe('Empty kimono collar')
      expect(panel.getAllByRole('listitem')).toHaveLength(4)
      expect(panel.getByRole('button', { name: 'Clear' }).getAttribute('aria-disabled')).toBe(
        'true',
      )

      await fireEvent.click(panel.getByRole('button', { name: 'Undo' }))

      expect(collarOf(panel)).toBe(YAMABUKI)
    })

    it('tries the layering whose details are open, even after an undo', async () => {
      const { getByRole, panel } = renderView({
        layering: findLayering('hana-yamabuki'),
        tab: 'layerings',
        today,
      })

      expect(collarOf(panel)).toBe(YAMABUKI)

      await fireEvent.click(getByRole('button', { name: 'Wear it' }))

      expect(panel.queryByText(/trying it on/)).toBeNull()

      await fireEvent.click(panel.getByRole('button', { name: 'Undo' }))

      expect(panel.getByText(/trying it on/)).not.toBeNull()
      expect(collarOf(panel)).toBe(YAMABUKI)
    })

    it('keeps the changes when its colours are changed again from its details', async () => {
      const { getByRole, panel, rerender } = renderView({
        layering: findLayering('hana-yamabuki'),
        tab: 'layerings',
        today,
      })

      await fireEvent.click(getByRole('button', { name: 'Change its colours' }))

      expect(collarOf(panel)).toBe(YAMABUKI)

      await rerender({ layering: undefined, tab: 'colours' })
      await fireEvent.click(linkTo('aiiro'))
      await rerender({ layering: findLayering('hana-yamabuki'), tab: 'layerings' })
      await fireEvent.click(getByRole('button', { name: 'Change its colours' }))
      await rerender({ layering: undefined, tab: 'colours' })

      expect(panel.getByText('1 layer changed')).not.toBeNull()
    })

    it('marks a layering only when the version of its tile is worn', async () => {
      const { getByRole, rerender } = renderView({
        layering: findLayering('koubai-no-nioi'),
        tab: 'layerings',
        text: 'nyokan',
        today,
      })

      await fireEvent.click(getByRole('button', { name: 'Wear it' }))
      await rerender({ layering: undefined, text: undefined })

      const tile = getByRole('button', { name: /^紅梅の匂/ })

      expect(tile.getAttribute('aria-pressed')).toBe('false')
      expect(tile.classList).toContain('changed')

      await fireEvent.click(tile)

      expect(tile.getAttribute('aria-pressed')).toBe('true')
    })

    it('drops the idea being tried when the page changes under the pointer', async () => {
      const { getByRole, panel, rerender } = renderView({ today })
      const before = collarOf(panel)

      await fireEvent.pointerEnter(panel.getByRole('button', { name: /^Quiet/ }))

      expect(collarOf(panel)).not.toBe(before)

      await rerender({ tab: 'layerings' })

      expect(collarOf(panel)).toBe(before)

      await fireEvent.pointerEnter(getByRole('button', { name: /^花山吹/ }))

      expect(collarOf(panel)).toBe(YAMABUKI)
    })

    it('lists one season at a time on phones, and wears on tap', async () => {
      const { container, getByRole, queryByRole } = renderView({
        layout: 'phone',
        tab: 'layerings',
        today,
      })
      const sheet = within(container.querySelector('.sheet') as HTMLElement)

      expect(sheet.getByText('Your own colours')).not.toBeNull()
      expect(queryByRole('button', { name: /^菊の御衣/ })).toBeNull()

      await fireEvent.click(getByRole('button', { name: '十月 From the tenth month' }))
      const row = getByRole('button', { name: /^菊の御衣/ })
      await fireEvent.pointerEnter(row)

      expect(sheet.getByText('Your own colours')).not.toBeNull()

      await fireEvent.click(row)

      expect(sheet.getByText('Kiku no onzo')).not.toBeNull()
      expect(sheet.getByRole('img').getAttribute('aria-label')?.split(', ')).toHaveLength(9)
    })
  })
})
