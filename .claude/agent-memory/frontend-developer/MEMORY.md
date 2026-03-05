# Frontend Developer Memory

## Project Structure
- Client code: `src/client/`
- Pages: `src/client/pages/` (HomePage.vue, ReceivingPage.vue, ReceivingDetailPage.vue)
- UI components: `src/client/components/ui/` (AppBadge.vue, AppCard.vue)
- Types: `src/client/types/index.ts`
- Router: `src/client/router.ts`
- CSS tokens: `src/client/tailwind.css`

## Component Patterns
- AppShell is inline in each page (no shared layout component yet)
- Nav uses RouterLink, not plain `<a>` tags
- HomePage uses plain `<a href>` for nav — ReceivingPage uses RouterLink (prefer RouterLink)
- `aria-current="page"` on active nav link; active link uses full opacity, others use `/60`

## Design Tokens (from tailwind.css @theme)
- Backgrounds: bg-primary (#1a1a2e), bg-surface (#16213e), bg-elevated (#0f3460)
- Text: text-primary (#e0d9b0), text-heading (#5dbb63)
- Accents: accent-green, accent-gold, accent-red, accent-blue
- Border: border (#2a2a4a)
- Fonts: font-display (Montserrat), font-data (JetBrains Mono)

## AppBadge Usage
- Variants: pending, partial, received, info, warning, danger
- Status maps directly: `<AppBadge :variant="po.status">{{ po.status }}</AppBadge>`

## ESLint Rules to Watch
- `@stylistic/arrow-parens`: Always use parens around arrow fn args `(x) =>`
- `@stylistic/brace-style`: `} catch` / `} finally` on same line (1TBS)
- `@stylistic/newline-per-chained-call`: Break chained calls onto new lines
- `@stylistic/space-before-function-paren`: NO space before parens — `function foo()` not `function foo ()`
- Browser globals (fetch, window, document, console) configured for `src/client/**/*.{ts,vue}` in eslint.config.js
- Run `npm run lint:fix` to auto-fix most issues

## API Patterns
- GET /api/purchase-orders returns `{ data: PurchaseOrderSummary[] }`
- GET /api/purchase-orders/:poNumber returns `{ data: { id, poNumber, status, notes, createdAt, character, items[] } }`
- 404 returns `{ error: "Purchase order \"PO-999\" not found" }`
- Use `encodeURIComponent()` when interpolating user input into URL paths
- PurchaseOrderSummary type in `src/client/types/index.ts`
