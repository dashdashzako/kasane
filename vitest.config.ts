import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'

import viteConfig from './vite.config'

const root = fileURLToPath(new URL('./', import.meta.url))

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      root,
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,vue}'],
        // App shell and router wiring are exercised by the Storybook tests, not unit tests.
        exclude: [
          'src/**/*.spec.ts',
          'src/**/*.stories.ts',
          'src/main.ts',
          'src/App.vue',
          'src/router/**',
          'src/test-setup.ts',
        ],
        thresholds: {
          lines: 90,
          functions: 90,
          branches: 90,
          statements: 90,
        },
      },
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            environment: 'jsdom',
            include: ['src/**/*.spec.ts'],
            exclude: [...configDefaults.exclude, 'e2e/**'],
            setupFiles: ['src/test-setup.ts'],
          },
        },
        {
          extends: true,
          plugins: [
            storybookTest({ configDir: fileURLToPath(new URL('./.storybook', import.meta.url)) }),
          ],
          // Screenshots are compared in CI only (CI=true locally to try them anyway).
          define: {
            __VISUAL_REGRESSION__: JSON.stringify(Boolean(process.env.CI)),
            // Set by Storybook itself outside Vitest (see src/router/index.ts).
            'import.meta.env.STORYBOOK': JSON.stringify('true'),
          },
          test: {
            name: 'storybook',
            setupFiles: ['.storybook/vitest.setup.ts'],
            browser: {
              enabled: true,
              // Storybook turns file writes off unless asked: screenshots need them.
              api: { allowWrite: true },
              headless: true,
              // Animations are gated on prefers-reduced-motion: disable them for stable screenshots.
              provider: playwright({ contextOptions: { reducedMotion: 'reduce' } }),
              instances: [{ browser: 'chromium' }],
              viewport: { width: 1280, height: 800 },
              expect: {
                toMatchScreenshot: {
                  comparatorName: 'pixelmatch',
                  comparatorOptions: {
                    // Anti-aliased pixels are ignored already. A count rather than a ratio: 0.1 % of
                    // a page is some 690 pixels, enough to miss a restyled button.
                    threshold: 0.1,
                    allowedMismatchedPixels: 10,
                  },
                },
              },
            },
          },
        },
      ],
    },
  }),
)
