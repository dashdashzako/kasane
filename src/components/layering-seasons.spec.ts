import { fireEvent, render } from '@testing-library/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { texts } from '@/data/historical-layerings'

import LayeringSeasons from './layering-seasons.vue'

describe('<layering-seasons>', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('starts with the season in progress', () => {
    const { getAllByRole } = render(LayeringSeasons, { props: { current: 'winter' } })
    const headings = getAllByRole('heading').map(({ textContent }) => textContent)

    expect(headings[0]).toContain('From the tenth month')
    expect(headings[0]).toContain('in season now')
    expect(headings[headings.length - 1]).toBe('Sources')
  })

  it('credits every source, with a link to it', async () => {
    const { getByRole, getByText } = render(LayeringSeasons, { props: { current: 'winter' } })

    for (const { link, title } of texts) {
      expect(getByText(title)).not.toBeNull()
      expect(getByRole('link', { name: link.label }).getAttribute('href')).toBe(link.href)
    }

    expect(getByRole('link', { name: 'Kasane no irome' })).not.toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Sources' }))

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(getByRole('heading', { name: 'Sources' }))
  })
})
