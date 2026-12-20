import { render } from '@testing-library/vue'
import { expect, it } from 'vitest'

import router from '@/router/index'

import IndexPage from './index.vue'

it('shows the title and a link to every color, nothing selected', () => {
  const { getAllByRole, getByRole, queryByRole } = render(IndexPage, {
    global: { plugins: [router] },
  })

  expect(getByRole('heading', { level: 1 }).textContent).toContain('襲')
  expect(getAllByRole('link')).toHaveLength(452)
  expect(queryByRole('region', { name: 'Selected colour' })).toBeNull()
})
