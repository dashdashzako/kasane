import { render } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import router from '@/router/index'

import ColorPage from './[hepburn].vue'

const renderPage = async (hepburn: string) => {
  await router.push({ name: '/color/[hepburn]', params: { hepburn } })

  return render(ColorPage, { global: { plugins: [router] } })
}

describe('color page', () => {
  beforeEach(() => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true })
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('shows the selected color', async () => {
    const { getByRole, getByText } = await renderPage('akaneiro')

    expect(getByRole('heading', { level: 1, name: '茜色' })).not.toBeNull()
    expect(getByText('あかねいろ')).not.toBeNull()
    expect(getByText('#B7282E')).not.toBeNull()
  })

  it('falls back to white for an unknown color', async () => {
    const { getByRole } = await renderPage('unknown')

    expect(getByRole('heading', { level: 1, name: '白' })).not.toBeNull()
  })

  it.each(['akaneiro', 'karacha-2'])('scrolls the %s swatch into view', async (hepburn) => {
    await renderPage(hepburn)

    const scrollIntoView = vi.mocked(Element.prototype.scrollIntoView)

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ behavior: 'auto', block: 'center' })
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById(hepburn))
  })

  it('jumps to the swatch on first load and animates later moves', async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false })
    await renderPage('akaneiro')
    await router.push({ name: '/color/[hepburn]', params: { hepburn: 'karacha' } })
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
})
