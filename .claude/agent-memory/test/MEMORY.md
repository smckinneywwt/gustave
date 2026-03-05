# Test Writer Agent Memory

## Client Test Patterns

### Rendering pages with route params
Use a custom router with `createRouter`/`createMemoryHistory`, push to the route, then pass as a plugin:
```ts
const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/receiving/:poNumber', component: ReceivingDetailPage }],
});
await router.push(`/receiving/${poNumber}`);
await router.isReady();
render(Component, { global: { plugins: [router] } });
```
The generic `renderWithRouter()` helper only has catch-all routes, so page components with specific route params need a custom router.

### MSW handler setup
- MSW server is initialized in `src/client/test/mocks/server.ts`, lifecycle managed in `setup.ts`
- Default handlers in `src/client/test/mocks/handlers.ts` (currently empty)
- Use `server.use()` in tests to add per-test handlers; `afterEach` resets them automatically
- Import from `msw`: `http`, `HttpResponse` (v2 API)

### Duplicate text in DOM
When testing page components, element text may appear in multiple sections (e.g., item names in a table AND a review panel). Use `within()` scoped queries or `getAllByText()` with length assertions instead of `getByText()`.

### Lint rules to watch for
- `testing-library/no-node-access`: Don't use `.closest()`, `.parentElement`, etc. Scope queries with `within()` on elements found via Testing Library queries.
- `@stylistic/newline-per-chained-call`: Break chained method calls like `within(el).getByText()` onto separate lines.

### Type widening for test data
When test fixtures use spread with overridden `status` fields (literal union types), the `setupHandlers` function parameter type must accommodate all variants. Use `{ data: { status: string; [key: string]: unknown } }` or define an explicit union type.

## Server Test Patterns

### Read-only endpoints (GET)
No `beforeEach`/`afterEach` cleanup needed for read-only tests. Just test response shape, status, and content.

### Mutating endpoints (POST/PUT/DELETE)
Must reset DB state in `beforeEach`/`afterEach` — see `receiving.test.ts` `resetPO()` pattern.

## Key File Paths
- Client test setup: `src/client/test/setup.ts`
- MSW server: `src/client/test/mocks/server.ts`
- MSW handlers: `src/client/test/mocks/handlers.ts`
- Render helper: `src/client/test/render.ts`
- Server test setup: `src/server/test/setup.ts`
- Vite/test config: `vite.config.ts`
