import { afterEach, expect } from 'vitest'
import { page } from 'vitest/browser'

declare const __VISUAL_REGRESSION__: boolean

afterEach(async ({ task }) => {
  if (!__VISUAL_REGRESSION__ || task.result?.state === 'fail') {
    return
  }

  await document.fonts.load('1em "Zen Old Mincho"', document.body.innerText)
  await document.fonts.ready
  // oxlint-disable-next-line vitest/no-standalone-expect -- afterEach runs inside each story test
  await expect.element(page.elementLocator(document.body)).toMatchScreenshot()
})
