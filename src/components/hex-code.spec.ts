import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import HexCode from './hex-code.vue'

class FakeClipboardItem {
  items: Record<string, string>

  constructor(items: Record<string, string>) {
    this.items = items
  }
}

const stubClipboard = () => {
  const write = vi.fn().mockResolvedValue(undefined)

  vi.stubGlobal('ClipboardItem', FakeClipboardItem)
  Object.defineProperty(navigator, 'clipboard', { value: { write }, configurable: true })
  // jsdom has no Permissions API: answer like browsers that cannot query clipboard-write.
  Object.defineProperty(navigator, 'permissions', {
    value: { query: () => Promise.reject(new TypeError('Unsupported permission')) },
    configurable: true,
  })

  return write
}

describe('<hex-code>', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(navigator, 'clipboard')
    Reflect.deleteProperty(navigator, 'permissions')
  })

  it('copies the hex code to the clipboard', async () => {
    const write = stubClipboard()

    const { findByRole } = render(HexCode, { props: { hexCode: '#B7282E' } })
    const button = await findByRole('button', { name: 'Copy #B7282E value to clipboard' })

    await fireEvent.click(button)

    await vi.waitFor(() =>
      expect(write).toHaveBeenCalledWith([new FakeClipboardItem({ 'text/plain': '#B7282E' })]),
    )
  })

  it('tells for a moment that the code is copied', async () => {
    stubClipboard()

    const { findByRole, getByRole } = render(HexCode, {
      props: { hexCode: '#B7282E', tipDuration: 50 },
    })
    const button = await findByRole('button')

    expect(getByRole('status').textContent).toBe('')

    await fireEvent.click(button)

    await vi.waitFor(() => expect(getByRole('status').textContent).toBe('Copied'))
    await vi.waitFor(() => expect(getByRole('status').textContent).toBe(''))
  })

  it('shows plain text when the clipboard is not supported', () => {
    const { queryByRole, getByText } = render(HexCode, { props: { hexCode: '#B7282E' } })

    expect(queryByRole('button')).toBeNull()
    expect(getByText('#B7282E')).not.toBeNull()
  })
})
