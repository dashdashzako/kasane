// Minimal GitHub REST call for workflow steps that run in containers without the gh CLI.
// Usage: node github-api.mjs <METHOD> <path relative to the repository> [JSON body]
const [method, path, body] = process.argv.slice(2)
const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_TOKEN } = process.env

const response = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/${path}`, {
  method,
  headers: {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${GITHUB_TOKEN}`,
    'X-GitHub-Api-Version': '2022-11-28',
  },
  body,
})

if (!response.ok) {
  console.error(`${method} ${path}: ${response.status} ${await response.text()}`)
  process.exit(1)
}
