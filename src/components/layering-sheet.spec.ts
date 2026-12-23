import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'

import { type Color, findColorByHepburn } from '@/data/colors'

import LayeringSheet from './layering-sheet.vue'

const color = (hepburn: string) => findColorByHepburn(hepburn) as Color
const layers = [color('kokiiro'), color('kurenai'), null, null]

const renderSheet = (initiallyOpen = false) => {
  const open = ref(initiallyOpen)
  const result = render(LayeringSheet, {
    props: {
      active: 1,
      layers,
      open: open.value,
      'onUpdate:open': async (value: boolean) => {
        open.value = value
        await result.rerender({ active: 1, layers, open: value })
      },
    },
  })

  const handle = () => result.getByRole('button', { expanded: open.value })

  return { ...result, handle, open }
}

const drag = async (target: Element, from: number, to: number) => {
  await fireEvent.pointerDown(target, { clientY: from, pointerId: 1 })
  await fireEvent.pointerMove(target, { clientY: (from + to) / 2, pointerId: 1 })
  await fireEvent.pointerMove(target, { clientY: to, pointerId: 1 })
  await fireEvent.pointerUp(target, { clientY: to, pointerId: 1 })
  await fireEvent.click(target)
}

describe('<layering-sheet>', () => {
  it('starts closed, with a compact list of layers', () => {
    const { handle, queryByRole } = renderSheet()

    expect(handle().getAttribute('aria-label')).toBe('Show layer details')
    expect(queryByRole('button', { name: 'Empty layer 2' })).toBeNull()
  })

  it('opens and closes when the handle is tapped', async () => {
    const { getByRole, getByText, handle, open } = renderSheet()

    await fireEvent.click(handle())

    expect(open.value).toBe(true)
    expect(getByRole('button', { name: 'Empty layer 2' })).not.toBeNull()
    expect(getByText(/Harmonise keeps 紅 in layer 2/)).not.toBeNull()

    await fireEvent.click(handle())

    expect(open.value).toBe(false)
  })

  it('opens when the handle is dragged up far enough', async () => {
    const { handle, open } = renderSheet()

    await drag(handle(), 500, 480)

    expect(open.value).toBe(false)

    await drag(handle(), 500, 400)

    expect(open.value).toBe(true)
  })

  it('closes when the handle is dragged down far enough', async () => {
    const { handle, open } = renderSheet(true)

    await drag(handle(), 100, 300)

    expect(open.value).toBe(false)
  })

  it('follows the finger while dragging, one way only', async () => {
    const { container, handle } = renderSheet()
    const sheet = container.querySelector<HTMLElement>('.sheet') as HTMLElement

    await fireEvent.pointerDown(handle(), { clientY: 500 })
    await fireEvent.pointerMove(handle(), { clientY: 550 })

    expect(sheet.style.transform).toBe('')

    await fireEvent.pointerMove(handle(), { clientY: 420 })

    expect(sheet.style.transform).toBe('translateY(-80px)')

    await fireEvent.pointerCancel(handle())

    expect(sheet.style.transform).toBe('')
  })

  it('ignores pointer moves that do not start on the handle', async () => {
    const { container, handle, open } = renderSheet()

    await fireEvent.pointerMove(handle(), { clientY: 100 })
    await fireEvent.pointerUp(handle(), { clientY: 100 })

    expect(container.querySelector<HTMLElement>('.sheet')?.style.transform).toBe('')
    expect(open.value).toBe(false)
  })

  it('closes on Escape and on a tap outside', async () => {
    const { container, handle, open } = renderSheet(true)

    await fireEvent.keyDown(window, { key: 'Escape' })

    expect(open.value).toBe(false)

    await fireEvent.click(handle())
    await fireEvent.click(container.querySelector('.backdrop') as Element)

    expect(open.value).toBe(false)
  })

  it('passes layer actions on', async () => {
    const { emitted, getByRole, handle } = renderSheet()

    await fireEvent.click(getByRole('button', { name: /^Layer 4/ }))
    await fireEvent.click(getByRole('button', { name: 'Harmonise around layer 2' }))
    await fireEvent.click(getByRole('button', { name: 'Clear' }))
    await fireEvent.click(handle())
    await fireEvent.click(getByRole('button', { name: 'Empty layer 2' }))

    expect(emitted('select')).toEqual([[3]])
    expect(emitted('harmonise')).toHaveLength(1)
    expect(emitted('clear')).toHaveLength(1)
    expect(emitted('remove')).toEqual([[1]])
  })
})
