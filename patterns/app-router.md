# App Router

**Impact:** CRITICAL  
**Tags:** app-router, layouts, routing, react-19

## Mental model

```
app/
├── layout.tsx          # Root shell — Server Component by default
├── page.tsx            # Route UI
├── (group)/            # Route group — no URL segment
├── [param]/            # Dynamic — validate params
├── api/                # Route Handlers
└── global-error.tsx    # Error boundary
```

- **Layouts** persist across navigations; use for chrome, providers that must not remount.
- **Pages** are leaf segments; compose Server + Client children.
- **Route groups** `(ops)`, `(portal)` organize without affecting URLs.

## Default: Server Component

```tsx
// app/(portal)/orders/page.tsx — no "use client"
import { getOrders } from '@/lib/data/orders';

export default async function OrdersPage() {
  const orders = await getOrders(); // runs on server
  return <OrdersList initial={orders} />;
}
```

Add `'use client'` only on `OrdersList` if it needs `useState`, gestures, or browser APIs.

## Dynamic segments

```tsx
type Props = { params: Promise<{ id: string }> };

export default async function OrderPage({ params }: Props) {
  const { id } = await params;
  // Validate id (Zod uuid) before DB lookup
}
```

Next.js 15+ passes `params` as a Promise — always `await params`.

## Parallel routes & intercepting (advanced)

Use `@modal` slots for intercepting routes (e.g. product quick-view). Keep modal content as Server Component when possible; client wrapper for focus trap.

## Navigation

- `<Link prefetch={...}>` — prefetch static shells; be careful prefetching personalized routes.
- `redirect()` / `notFound()` from `next/navigation` in Server Components and Server Actions.

## proxy.ts (Next.js 16)

Next.js 16 renames `middleware.ts` to `proxy.ts`, which always runs on the **Node.js runtime**. The runtime cannot be configured, and the edge runtime is not supported in `proxy.ts`. The Next.js 16 upgrade guide says apps that need the edge runtime can keep using the deprecated `middleware.ts` for now. Use `proxy.ts` for optimistic auth redirects — **not** for heavy DB logic. Secure checks still belong in Server Components, Actions, and Route Handlers.

Hand off Worker-specific proxy limits to `patterns/deployment-workers.md`.

## References

- [Next.js App Router](https://nextjs.org/docs/app)
- [Next.js 16 blog](https://nextjs.org/blog/next-16)
- [anti-patterns.md](../anti-patterns.md)
