import { afterEach, expect } from 'vitest'
import { page } from 'vitest/browser'

// Set from process.env.CI in vitest.config.ts: this file runs in the browser.
declare const __VISUAL_REGRESSION__: boolean

// Visual regression: every story is compared to its reference screenshot once rendered.
// References are produced and compared in CI only, to avoid OS rendering differences.
afterEach(async ({ task }) => {
  if (!__VISUAL_REGRESSION__ || task.result?.state === 'fail') {
    return
  }

  // Unicode-range faces only load once layout needs their glyphs: ask for them explicitly.
  await Promise.all(
    ['1em "Zen Old Mincho"', '1em "IBM Plex Mono"'].map((font) =>
      document.fonts.load(font, document.body.innerText),
    ),
  )
  await document.fonts.ready
  // oxlint-disable-next-line vitest/no-standalone-expect -- afterEach runs inside each story test
  await expect.element(page.elementLocator(document.body)).toMatchScreenshot()
})
