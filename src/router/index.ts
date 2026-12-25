import { createMemoryHistory, createRouter, createWebHistory } from 'vue-router'
import { handleHotUpdate, routes } from 'vue-router/auto-routes'

const router = createRouter({
  // Storybook owns the address of its preview frame: stories must not change it.
  history: import.meta.env.STORYBOOK
    ? createMemoryHistory()
    : createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Addresses used to be /#/color/…: keep links shared back then working.
router.beforeEach(({ hash }) =>
  hash.startsWith('#/') ? { path: hash.slice(1), replace: true } : undefined,
)

if (import.meta.hot && import.meta.env.MODE !== 'test') {
  handleHotUpdate(router)
}

export default router
