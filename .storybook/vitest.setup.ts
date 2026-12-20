import { afterEach, expect } from 'vitest'
import { page } from 'vitest/browser'

// Visual regression: every story is compared to its reference screenshot once rendered.
// References are produced and compared in CI only, to avoid OS rendering differences.
afterEach(async ({ task }) => {
  if (task.result?.state === 'fail') {
    return
  }

  await document.fonts.ready
  // oxlint-disable-next-line vitest/no-standalone-expect -- afterEach runs inside each story test
  await expect.element(page.elementLocator(document.body)).toMatchScreenshot()
})
