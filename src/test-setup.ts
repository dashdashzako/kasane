import type { JSDOM } from 'jsdom'

import { cleanup } from '@testing-library/vue'
import { afterEach, beforeEach, vi } from 'vitest'

declare const jsdom: JSDOM

for (const key of ['localStorage', 'sessionStorage'] as const) {
  Object.defineProperty(globalThis, key, { configurable: true, value: jsdom.window[key] })
}

export const mockMatchMedia = ({ narrow = false, reducedMotion = true } = {}) => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    addEventListener: vi.fn(),
    matches: query.includes('max-width') ? narrow : reducedMotion,
    media: query,
    removeEventListener: vi.fn(),
  }))
}

beforeEach(() => {
  localStorage.clear()
  mockMatchMedia()
})

afterEach(() => {
  cleanup()
})
