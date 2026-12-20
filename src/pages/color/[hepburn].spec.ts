import { render } from '@testing-library/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import router from '@/router/index'

import ColorPage from './[hepburn].vue'

const renderPage = async (hepburn: string) => {
  await router.push({ name: '/color/[hepburn]', params: { hepburn } })

  return render(ColorPage, { global: { plugins: [router] } })
}

describe('color page', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('shows the selected color', async () => {
    const { getByRole, getByText } = await renderPage('akaneiro')

    expect(getByRole('heading', { level: 2, name: '茜色' })).not.toBeNull()
    expect(getByText('あかねいろ · Akaneiro')).not.toBeNull()
    expect(getByRole('link', { name: '茜色 あかねいろ' }).getAttribute('aria-current')).toBe('true')
  })

  it('falls back to white for an unknown color', async () => {
    const { getByRole } = await renderPage('unknown')

    expect(getByRole('heading', { level: 2, name: '白' })).not.toBeNull()
  })

  it.each(['akaneiro', 'karacha-2'])('scrolls the %s band into view', async (hepburn) => {
    await renderPage(hepburn)

    const scrollIntoView = vi.mocked(Element.prototype.scrollIntoView)

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ behavior: 'auto', block: 'center' })
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById(hepburn))
  })
})
