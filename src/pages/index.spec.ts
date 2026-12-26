import { fireEvent, render, within } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from '@/App.vue'
import router from '@/router/index'

const renderAt = async (path: string) => {
  await router.push(path)

  const result = render(App, { global: { plugins: [router] } })
  await flushPromises()

  return result
}

describe('page', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('shows the title and a link to every colour, none selected', async () => {
    const { getAllByRole, getByRole } = await renderAt('/')
    const links = getAllByRole('link')

    expect(getByRole('heading', { level: 1 }).textContent).toContain('襲')
    expect(links).toHaveLength(452 + 5)
    expect(links.slice(5).some((link) => link.hasAttribute('aria-current'))).toBe(false)
  })

  it('shows the colour of the address', async () => {
    const { getByRole, getByText } = await renderAt('/color/akaneiro')

    expect(getByText('#B7282E')).not.toBeNull()
    expect(getByText('あかねいろ')).not.toBeNull()
    expect(getByRole('link', { name: '茜色 あかねいろ' }).getAttribute('aria-current')).toBe('true')
  })

  it('falls back to white for an unknown colour', async () => {
    const { getByText } = await renderAt('/color/unknown')

    expect(getByText('#FFFFFF')).not.toBeNull()
  })

  it('opens links shared when addresses had a hash', async () => {
    const { getByText } = await renderAt('/#/color/akaneiro')

    expect(router.currentRoute.value.fullPath).toBe('/color/akaneiro')
    expect(getByText('#B7282E')).not.toBeNull()
  })

  it.each(['akaneiro', 'karacha-2'])('scrolls to %s', async (hepburn) => {
    await renderAt(`/color/${hepburn}`)

    const scrollIntoView = vi.mocked(Element.prototype.scrollIntoView)

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ behavior: 'auto', block: 'center' })
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById(hepburn))
  })

  it('keeps the view, and so the undo history, when a colour is picked', async () => {
    const { container } = await renderAt('/')
    const view = container.querySelector('.kasane')
    const panel = within(container.querySelector('aside') as HTMLElement)

    await fireEvent.click(document.getElementById('aiiro') as HTMLElement)
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/color/aiiro')
    expect(container.querySelector('.kasane')).toBe(view)

    await fireEvent.click(panel.getByRole('button', { name: 'Undo' }))

    expect(panel.getByRole('img').getAttribute('aria-label')).toBe(
      'Kimono collar layering 濃色, 紅, 長春色, 石竹色',
    )
  })

  it('opens a layering from its address, in the version of a text', async () => {
    const { getByRole } = await renderAt('/layerings/koubai-no-nioi?text=nyokan')

    expect(getByRole('heading', { name: '紅梅の匂' })).not.toBeNull()
    expect(getByRole('link', { name: '1481' }).getAttribute('aria-current')).toBe('true')
  })

  it.each(['/layerings', '/layerings/unknown'])('lists the layerings at %s', async (path) => {
    const { getByRole } = await renderAt(path)

    expect(getByRole('heading', { name: 'Sources' })).not.toBeNull()
    expect(getByRole('link', { name: 'Traditional layerings' }).getAttribute('aria-current')).toBe(
      'page',
    )
  })

  it('goes to the other page from the shortcuts, and keeps the one that is open', async () => {
    const { container } = await renderAt('/color/aiiro')
    const skipTo = async (index: number) => {
      await fireEvent.click(container.querySelectorAll('.shortcuts a')[index] as HTMLElement)
      await flushPromises()

      return [router.currentRoute.value.path, document.activeElement?.id]
    }

    expect(await skipTo(0)).toEqual(['/color/aiiro', 'colours'])
    expect(await skipTo(1)).toEqual(['/layerings', 'layerings'])

    await router.push('/layerings/hana-yamabuki')
    await flushPromises()

    expect(await skipTo(1)).toEqual(['/layerings/hana-yamabuki', 'layerings'])
    expect(container.querySelectorAll('#layerings')).toHaveLength(1)
    expect(await skipTo(0)).toEqual(['/', 'colours'])
  })

  it('goes from a layering to its details, then to its colours', async () => {
    const { container, getByRole } = await renderAt('/layerings')
    const panel = within(container.querySelector('aside') as HTMLElement)

    await fireEvent.click(getByRole('button', { name: /^花山吹/ }))
    await fireEvent.click(panel.getByRole('link', { name: 'Details' }))
    await flushPromises()

    expect(router.currentRoute.value.fullPath).toBe('/layerings/hana-yamabuki?text=masasuke')

    await fireEvent.click(getByRole('button', { name: 'Change its colours' }))
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/')
    expect(panel.getAllByRole('listitem').length).toBeGreaterThanOrEqual(6)
  })

  it.each([
    ['/', 'Kasane - Traditional Colors of Japan'],
    ['/color/aiiro', 'Aiiro 藍色 - Kasane'],
    ['/layerings', 'Traditional layerings - Kasane'],
    ['/layerings/unknown', 'Traditional layerings - Kasane'],
    ['/layerings/hana-yamabuki', 'Hana yamabuki 花山吹 - Kasane'],
  ])('is titled after what it shows at %s', async (path, title) => {
    await renderAt(path)

    expect(document.title).toBe(title)
  })

  describe('keeps the place of keyboard users', () => {
    const press = async (element: HTMLElement) => {
      element.focus()
      await fireEvent.click(element)
      await flushPromises()

      return document.activeElement
    }

    it('when a button has nothing left to do, or leaves', async () => {
      const { container } = await renderAt('/')
      const panel = within(container.querySelector('aside') as HTMLElement)
      const clear = panel.getByRole('button', { name: 'Clear' })
      const undo = panel.getByRole('button', { name: 'Undo' })

      expect(await press(panel.getByRole('button', { name: 'Empty layer 3' }))).toBe(
        panel.getByRole('button', { name: /^Layer 3/ }),
      )
      expect(await press(undo)).toBe(undo)
      expect(undo.getAttribute('aria-disabled')).toBe('true')
      expect(await press(clear)).toBe(clear)
      expect(clear.getAttribute('aria-disabled')).toBe('true')

      await press(panel.getByRole('button', { name: /^Layer 2/ }))
      await press(clear)

      expect(panel.getByRole('button', { name: /^Layer 2/ }).getAttribute('aria-pressed')).toBe(
        'true',
      )
    })

    it('from a layering to the next, to its colours and back', async () => {
      const { container } = await renderAt('/layerings/hana-yamabuki')
      const article = within(container.querySelector('article') as HTMLElement)
      const next = article.getByRole('link', { name: /^Next/ })

      expect(document.activeElement).toBe(document.body)
      expect(await press(next)).toBe(next)
      expect((await press(article.getByRole('button', { name: 'Wear it' })))?.textContent).toBe(
        'Worn',
      )
      expect((await press(article.getByRole('button', { name: 'Change its colours' })))?.id).toBe(
        'layering',
      )

      await fireEvent.click(document.getElementById('aiiro') as HTMLElement)
      await flushPromises()

      const panel = within(container.querySelector('aside') as HTMLElement)

      expect(await press(panel.getByRole('button', { name: 'Restore' }))).toBe(
        panel.getByRole('link', { name: 'Details' }),
      )

      await press(panel.getByRole('link', { name: 'Details' }))

      const list = container.querySelector('article a') as HTMLElement

      expect((await press(list))?.id).toBe('layerings')
      expect(router.currentRoute.value.path).toBe('/layerings')
    })
  })

  it('has an anchor for the sources, on load and from the page', async () => {
    const { getAllByRole, getByRole } = await renderAt('/layerings#sources')
    const heading = getByRole('heading', { name: 'Sources' })
    const scrollIntoView = vi.mocked(Element.prototype.scrollIntoView)

    expect(heading.id).toBe('sources')
    expect(scrollIntoView.mock.contexts).toEqual([heading])

    const [top] = getAllByRole('link', { name: 'Sources' })

    expect(top?.getAttribute('href')).toBe('/layerings#sources')

    await fireEvent.click(top as HTMLElement)
    await flushPromises()

    expect(scrollIntoView).toHaveBeenCalledTimes(2)
    expect(document.activeElement).toBe(heading)
  })
})
