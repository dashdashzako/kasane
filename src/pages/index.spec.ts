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
    expect(links).toHaveLength(452)
    expect(links.some((link) => link.hasAttribute('aria-current'))).toBe(false)
  })

  it('shows the colour of the address', async () => {
    const { getByRole, getByText } = await renderAt('/color/akaneiro')

    expect(getByText('#B7282E')).not.toBeNull()
    expect(getByText('あかねいろ').tagName).toBe('RT')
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
    // Looking up roles among the hundreds of links of the cloth takes seconds: stay in the panel.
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
})
