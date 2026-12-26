import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { findLayering, type HistoricalLayering } from '@/data/historical-layerings'
import router from '@/router'

import LayeringDetails from './layering-details.vue'

const renderDetails = (id: string, props = {}) =>
  render(LayeringDetails, {
    global: { plugins: [router] },
    props: { layering: findLayering(id) as HistoricalLayering, ...props },
  })

describe('<layering-details>', () => {
  it('names its source and links to it', () => {
    const { getByRole, getByText } = renderDetails('koubai-no-nioi', { text: 'donge' })

    expect(getByText('Donge-in no miya kazarishou')).not.toBeNull()
    expect(getByText('曇華院殿装束抄')).not.toBeNull()
    expect(getByRole('link', { name: /doi\.org/ }).getAttribute('href')).toBe(
      'https://doi.org/10.82748/rb00006076',
    )
  })

  it('offers versions only when several texts have the layering', () => {
    const { queryByRole } = renderDetails('rindou')

    expect(queryByRole('navigation', { name: 'Versions' })).toBeNull()
  })

  it('leads to the layerings before and after, all the way round', () => {
    const { getByRole } = renderDetails('suou-no-nioi')

    expect(getByRole('link', { name: 'Previous: 裏菊' })).not.toBeNull()
    expect(getByRole('link', { name: 'Next: 松重' })).not.toBeNull()
  })

  it('lists the robes on phones', () => {
    const { container } = renderDetails('hana-yamabuki', { compact: true, worn: true })
    const robes = [...container.querySelectorAll('.robe')].map(({ textContent }) => textContent)

    expect(robes).toHaveLength(6)
    expect(robes[0]).toContain('lined with 黄')
    expect(robes[5]).toContain('unlined, next to the skin')
  })
})
