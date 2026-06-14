# use cache (Composable Caching)

**Impact:** HIGH  
**Tags:** use-cache, revalidation, ppr, suspense

## Next.js 16 shift

Caching is **opt-in**. Mark routes, components, or functions with `'use cache'` — do not assume `fetch()` is cached by default.

```typescript
'use cache';

export async function getMenuCatalog() {
  const res = await fetch('https://api.example.com/menu', {
    next: { tags: ['menu-catalog'] },
  });
  return res.json();
}
```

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
| `revalidateTag(tag)` | SWR — serve stale, refresh in background |
| `updateTag(tag)` | Read-your-writes — user sees their mutation immediately |
| `refresh()` | Re-fetch uncached dynamic data in place |

Call from Server Actions after mutations that affect cached views.

## `React.cache` vs `'use cache'`

`React.cache` dedupes within a request. `'use cache'` persists across requests (with tag invalidation). Values from `React.cache` outside a `'use cache'` boundary are **not** visible inside it.

## Partial Prerendering (PPR)

Experimental — static shell + dynamic holes. Aligns with Suspense boundaries. Verify target platform support (OpenNext documents PPR status for Workers).

## References

- [use cache directive](https://nextjs.org/docs/app/api-reference/directives/use-cache)
- [Caching guide](https://nextjs.org/docs/app/getting-started/caching)
- [Next.js 16 blog — Cache Components](https://nextjs.org/blog/next-16)
