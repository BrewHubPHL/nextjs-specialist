# Anti-Patterns

---

## Security

### ❌ Server Action without auth check

Actions are invokable via direct POST. Always verify session inside the action.

### ❌ Trusting `formData.get('userId')` or tool-supplied IDs

Resolve identity from verified session/JWT.

### ❌ Importing service-role Supabase in `'use client'`

Use `import 'server-only'` on data layers.

### ❌ Returning full DB rows from actions

Return `{ success: true }` or minimal DTOs.

### ❌ Custom Route Handler POST with cookie auth, no CSRF plan

Server Actions get CSRF free; Route Handlers don't.

---

## Caching & data truth

### ❌ `'use cache'` on prices, carts, or permissions

Stale financial state is a revenue and trust bug. Recompute server-side.

### ❌ Assuming default `fetch` caching (Next.js 13 behavior)

Next.js 16 — caching is opt-in (`'use cache'` under `cacheComponents: true`, or `unstable_cache`).

### ❌ `revalidateTag` when user expects instant UI update

Use `updateTag` for read-your-writes in a Server Action. It is Server-Actions-only; from a Route Handler, use `revalidateTag(tag, { expire: 0 })`.

### ❌ One-argument `revalidateTag(tag)`

Deprecated in Next.js 16, and TypeScript flags it. Pass a profile: `'max'` for stale-while-revalidate, `{ expire: 0 }` for immediate expiry.

### ❌ Server Actions or `'use cache'` in code a static export also builds

`output: 'export'` fails on `'use server'` and does not support `'use cache'`. If a native app (for example Capacitor) is a static export of the same source tree, use neither.

---

## Architecture

### ❌ `'use client'` on entire pages

Ships unnecessary JS; kills RSC benefits. Client islands only.

### ❌ Passing functions or DB clients as props to client components

Not serializable — pass IDs, fetch on server.

### ❌ Server Action for Stripe/Square webhooks

Use Route Handlers with signature verification.

### ❌ Heavy DB logic in `proxy.ts` / middleware

Optimistic redirects only; authorize in Actions/RSC.

### ❌ `after()` for payment finality

Payments need synchronous confirmation + DB commit before response.

---

## AI / streaming

### ❌ `streamText()` before rate limit or allergen/safety gate

Gate first, model second.

### ❌ Generative UI without Zod at render boundary

Tool JSON is untrusted input.

### ❌ Exposing Python ADK directly to the WebView

Bridge through signed Next.js Route Handlers.

---

## Deployment

### ❌ Only testing with `next dev` before Workers deploy

Run `opennextjs-cloudflare preview`. If the deployed Worker wraps OpenNext (an edge router), preview skips the wrapper. Use `wrangler dev` with the real `wrangler.jsonc` as well.

### ❌ Missing `nodejs_compat` on Worker

Node APIs silently fail or build breaks.

### ❌ `@opennextjs/cloudflare` < 1.3.0

SSRF vulnerability (CVE) — upgrade.

### ❌ Secrets in `NEXT_PUBLIC_*`

Public env vars ship to the browser bundle.

---

## React / UX

### ❌ Forgetting `await params` (Next.js 15+)

Dynamic route `params` is a Promise.

### ❌ No Suspense around slow Server Component slices

Blocks entire page TTFB.

### ❌ `useEffect` fetch for data available at render time

Fetch in Server Component instead.

---

## Agent failures

### ❌ Loading all `patterns/` files for a small task

One pattern file per task.

### ❌ Node APIs `workerd` doesn't support inside `proxy.ts` on a Workers target

`proxy.ts` always runs on Node.js. OpenNext's Node-middleware support is experimental (1.20.3+, `nodejs_compat`), so check the support matrix in `patterns/deployment-workers.md`.

### ❌ `export const runtime = 'edge'` under OpenNext

The edge runtime is not supported by `@opennextjs/cloudflare`. Use the default Node.js runtime.
