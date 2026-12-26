import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import MixedText from './mixed-text.vue'

const japaneseIn = (text: string) => {
  const { container } = render(MixedText, { props: { text } })

  expect(container.textContent).toBe(text)

  return [...container.querySelectorAll('[lang=ja]')].map((element) => element.textContent)
}

describe('<mixed-text>', () => {
  it('marks the Japanese words of an English text', () => {
    expect(japaneseIn('Usuyou 薄様')).toEqual(['薄様'])
    expect(japaneseIn('Kurenai · for 紅 · lined with より淡い紫')).toEqual(['紅', 'より淡い紫'])
  })

  it('leaves a text without Japanese as it is', () => {
    expect(japaneseIn('Murasaki no nioi · outside')).toEqual([])
  })
})
