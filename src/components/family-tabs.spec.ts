import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import FamilyTabs from './family-tabs.vue'

describe('<family-tabs>', () => {
  it('offers all colours and every family, all colours first', () => {
    const { getAllByRole, getByRole } = render(FamilyTabs)

    expect(getAllByRole('button').map(({ textContent }) => textContent?.trim())).toEqual([
      '全',
      '赤',
      '橙',
      '茶',
      '黄',
      '緑',
      '青',
      '紫',
      '鼠',
    ])
    expect(getByRole('button', { name: 'All colours' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('picks a family, then all colours again', async () => {
    const { emitted, getByRole, rerender } = render(FamilyTabs, { props: { modelValue: null } })

    await fireEvent.click(getByRole('button', { name: 'Blues' }))
    await rerender({ modelValue: 5 })

    expect(getByRole('button', { name: 'Blues' }).getAttribute('aria-pressed')).toBe('true')

    await fireEvent.click(getByRole('button', { name: 'All colours' }))

    expect(emitted('update:modelValue')).toEqual([[5], [null]])
  })
})
