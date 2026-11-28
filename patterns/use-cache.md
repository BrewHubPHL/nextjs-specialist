# use cache (Composable Caching)

**Impact:** HIGH  
**Tags:** use-cache, revalidation, ppr, suspense

## Next.js 16 shift

Caching is **opt-in**. Do not assume `fetch()` is cached by default. `'use cache'` is a Cache Components feature: enable it with `cacheComponents: true` in `next.config.ts` (this replaced the removed `experimental.useCache` / `experimental.dynamicIO` flags). Check the current `cacheComponents` docs for any companion flags.

```typescript
import { cacheTag, cacheLife } from 'next/cache';

export async function getMenuCatalog() {
  'use cache';
  cacheTag('menu-catalog');
  cacheLife('hours');
  const res = await fetch('https://api.example.com/menu');
  return res.json();
}
```

- Set tags with `cacheTag()` and lifetime with `cacheLife()` inside the cached scope. `fetch(..., { next: { tags } })` still tags individual fetches.
- Cached scopes cannot read `cookies()`, `headers()` or `searchParams`, including through helpers they call. Read those outside and pass the values in as arguments. `'use cache: private'` exists for the rare case that cannot be refactored.
- Not supported in a static export, and Cache Components requires the Node.js runtime (no `runtime` route segment export).

## What to cache

| Safe | Never cache without server revalidation |
|------|----------------------------------------|
| Public menu catalog | Cart totals, prices |
| Store hours / static config | User-specific orders |
| Marketing copy | Permission / role state |
| Non-personalized CMS | Inventory counts for checkout |

**Rule:** If a malicious stale value costs money or leaks data, don't `'use cache'` it — recompute on the server per request.

## Suspense + cache composition

Cached shells can wrap dynamic holes:

```tsx
export default async function MenuPage() {
  return (
    <Suspense fallback={<MenuSkeleton />}>
      <CachedMenuShell />
    </Suspense>
  );
}
```

Dynamic notification badges use `refresh()` or uncached fetches — not cached shells.

## Revalidation API (Next.js 16)

| Function | Semantics |
|----------|-----------|
| `revalidateTag(tag, 'max')` | SWR — serve stale, refresh in background |
| `revalidateTag(tag, { expire: 0 })` | Expire now — next request blocks on fresh data. Use from Route Handlers and webhooks |
| `updateTag(tag)` | Read-your-writes — user sees their mutation immediately. **Server Actions only** |
| `refresh()` | Re-fetch uncached dynamic data in place |

The one-argument `revalidateTag(tag)` is deprecated in Next.js 16 and TypeScript flags it. Call these after mutations that affect cached views: `updateTag` from a Server Action, `revalidateTag` from a Server Action or Route Handler.

## `React.cache` vs `'use cache'`

`React.cache` dedupes within a request. `'use cache'` persists across requests (with tag invalidation). Values from `React.cache` outside a `'use cache'` boundary are **not** visible inside it.

## Partial Prerendering (PPR)

Static shell + dynamic holes, aligned with Suspense boundaries. In Next.js 16 the experimental PPR flag and the `experimental_ppr` segment config are gone; you opt in through `cacheComponents: true`. Verify target platform support (OpenNext lists PPR and `'use cache'` as supported on Workers).

## References

- [use cache directive](https://nextjs.org/docs/app/api-reference/directives/use-cache)
- [Caching guide](https://nextjs.org/docs/app/getting-started/caching)
- [Next.js 16 blog — Cache Components](https://nextjs.org/blog/next-16)
