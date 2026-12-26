# kasane

Traditional Colors of Japan.

## Project Setup

```sh
pnpm install
```

### Compile and Hot-Reload for Development

```sh
pnpm run dev
```

### Type-Check, Compile and Minify for Production

```sh
pnpm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
pnpm run test:unit
pnpm run test:coverage # fails under 90% coverage
```

### Develop components with [Storybook](https://storybook.js.org/)

```sh
pnpm run storybook
```

Every story is also a Vitest browser test (`pnpm run test:storybook`): its `play` function and
accessibility checks run, then the page is compared with a reference screenshot.

Reference screenshots live next to the stories in `__screenshots__/` and are only produced by CI,
in the Playwright image pinned in `.github/workflows/ci.yml`, so they never depend on your OS.
Locally, `pnpm run test:storybook` skips the comparison (set `CI=true` to run it anyway; macOS and
Windows captures are git-ignored).

- When the "Storybook and visual regression" job fails, a comment on the pull request links to the
  Vitest report: open a failed story to compare the reference, the new screenshot and the
  difference. The report is a second Cloudflare preview, deleted when the pull request is closed.
  Pull requests from forks have no link: unzip the `visual-regression-report` artifact of the job
  in `vitest-report/` and run `npx vite preview --outDir vitest-report`.
- When the new screenshots are the right ones, add the `update-screenshots` label to the pull
  request. The "Update visual references" workflow commits the new references to the branch and
  runs CI again.
  It does not run for pull requests from forks or on `main`: push the branch to this repository
  and run the workflow on it instead.

### Lint with [ESLint](https://eslint.org/) and [Oxlint](https://oxc.rs/)

```sh
pnpm run lint
pnpm run format
```

## Historical layerings

`src/data/historical-layerings.ts` holds the layerings of the `/layerings` pages, as three court
dress manuals give them. The page credits these sources. The site colours that stand for the names
in the texts are an interpretation: the manuals give no shade.

## Commits and releases

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), checked by
commitlint on commit and in CI. On `main`, [semantic-release](https://semantic-release.gitbook.io/)
picks the next version from them: when a release is due, it builds the site, publishes a GitHub
release with the build attached, and the site is deployed to Cloudflare.

## Hosting

The site is a [Cloudflare Worker](https://developers.cloudflare.com/workers/static-assets/) made of
static files only, configured in `wrangler.jsonc`. Unknown paths serve `index.html`, so addresses
such as `/color/akaneiro` work when opened directly.

- Every pull request from this repository gets its own preview; its address is posted as a comment,
  and the preview is deleted when the pull request is closed (`.github/workflows/preview.yml`).
- GitHub Pages, the former host, only redirects to the new address (`redirect/index.html`),
  including old `/#/color/…` links.

Both workflows need two repository secrets: `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`
(created from the "Edit Cloudflare Workers" template).
