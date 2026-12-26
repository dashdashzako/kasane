import { render } from '@testing-library/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { bibliography } from '@/data/historical-layerings'
import router from '@/router'

import LayeringSeasons from './layering-seasons.vue'

const renderSeasons = () =>
  render(LayeringSeasons, { global: { plugins: [router] }, props: { current: 'winter' } })

describe('<layering-seasons>', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('starts with the season in progress', () => {
    const { getAllByRole } = renderSeasons()
    const headings = getAllByRole('heading').map(({ textContent }) => textContent)

    expect(headings[0]).toContain('From the tenth month')
    expect(headings[0]).toContain('in season now')
    expect(headings[headings.length - 1]).toBe('Sources')
  })

  it('lists every source as a reference, in alphabetical order', () => {
    const { container, getByRole } = renderSeasons()

    const references = [...container.querySelectorAll('.sources li')].map(({ textContent }) =>
      textContent?.replace(/\s+/g, ' ').trim(),
    )

    expect(references).toHaveLength(4)
    expect(references[0]).toMatch(
      /^Bryant, Anthony J\. “Kasane no irome\.” Sengoku Daimyo\. https:/,
    )
    expect(references[1]).toBe(
      'Ichijou Kanera. Nyokan kazarishou 女官飾抄. Ca. 1481. Manuscript copy, National Diet Library, Tokyo. https://dl.ndl.go.jp/pid/2541389.',
    )

    expect(getByRole('link', { name: 'Bryant, Anthony J.' }).getAttribute('href')).toBe(
      'https://sengokudaimyo.com/anthony-j-bryant',
    )

    for (const { href } of bibliography) {
      expect(getByRole('link', { name: href }).getAttribute('href')).toBe(href)
    }
  })
})
