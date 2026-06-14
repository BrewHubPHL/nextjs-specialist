# Server Components

**Impact:** CRITICAL  
**Tags:** rsc, use-client, composition

## Decision tree

```
Needs useState/useEffect/event handlers/browser APIs?
  YES → 'use client' leaf component
  NO  → Server Component (default)
```

## Composition pattern

```tsx
// page.tsx — Server
import { ProductGrid } from './product-grid'; // Server
import { AddToCartButton } from './add-to-cart-button'; // Client island

export default async function MenuPage() {
  const products = await fetchMenu(); // server fetch
  return (
    <ProductGrid products={products}>
      {(product) => <AddToCartButton productId={product.id} />}
    </ProductGrid>
  );
}
```

Push `'use client'` to the **smallest** subtree that needs interactivity.

## Passing data across the boundary

Only **serializable** props cross Server → Client:

- ✅ string, number, boolean, plain objects, arrays, Date (serialized)
- ❌ Functions, class instances, Supabase service client, DB connections

Pass IDs; fetch sensitive data on the server.

## Async Server Components

Server Components can `await` directly. Wrap slow or optional slices in `<Suspense>`:

```tsx
import { Suspense } from 'react';

export default function DashboardPage() {
  return (
    <>
      <h1>Dashboard</h1>
      <Suspense fallback={<MetricsSkeleton />}>
        <LiveMetrics />
      </Suspense>
    </>
  );
}
```

## React 19.2 `<Activity>`

Preserves UI state across navigations for expensive client subtrees. Use when tab-like navigation should not reset scroll/form state.

## `import 'server-only'`

Any module that imports secrets or service-role clients:

```typescript
import 'server-only';

export async function getManagerStats() { ... }
```

Build fails if a Client Component imports this module.

## Generative UI from AI tools

Components rendering LLM tool output must **validate with Zod** at the render boundary. Treat tool payloads as untrusted — show fallback on parse failure.

## References

- [Server Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [examples/brew-hub-integration.md](../examples/brew-hub-integration.md)
