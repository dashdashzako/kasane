import type { JSDOM } from 'jsdom'

import { cleanup } from '@testing-library/vue'
import { afterEach, beforeEach, vi } from 'vitest'

// Vitest exposes the jsdom instance of the test environment.
declare const jsdom: JSDOM

// Node 25+ has its own Web Storage getters, which hide jsdom's (and return nothing unless
// Node is given a storage file): put jsdom's storage back.
for (const key of ['localStorage', 'sessionStorage'] as const) {
  Object.defineProperty(globalThis, key, { configurable: true, value: jsdom.window[key] })
}

/**
 * jsdom has no matchMedia: answer as a wide screen with reduced motion, unless a test says
 * otherwise. `narrow` matches max-width queries, `reducedMotion` the prefers-reduced-motion one.
 */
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
