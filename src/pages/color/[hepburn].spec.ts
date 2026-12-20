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

  it('scrolls the selected swatch into view', async () => {
    await renderPage('akaneiro')

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'auto',
      block: 'center',
    })
  })
})
