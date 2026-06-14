# Server Actions

**Impact:** CRITICAL  
**Tags:** server-actions, use-action-state, security, forms

## Definition

```typescript
'use server';

import { z } from 'zod';
import { revalidateTag } from 'next/cache';
import { auth } from '@/lib/auth';

const UpdateNameSchema = z.object({
  name: z.string().min(1).max(100),
});

export async function updateName(
  _prev: { error?: string } | null,
  formData: FormData
) {
  const session = await auth();
  if (!session?.user) return { error: 'Unauthorized' };

  const parsed = UpdateNameSchema.safeParse({
    name: formData.get('name'),
  });
  if (!parsed.success) return { error: 'Invalid name' };

  await db.updateUserName(session.user.id, parsed.data.name);
  revalidateTag(`user:${session.user.id}`);
  return { error: undefined };
}
```

## Client invocation with `useActionState`

```tsx
'use client';

import { useActionState } from 'react';
import { updateName } from './actions';

export function NameForm() {
  const [state, action, pending] = useActionState(updateName, null);

  return (
    <form action={action}>
      <input name="name" disabled={pending} />
      {state?.error && <p role="alert">{state.error}</p>}
      <button type="submit" disabled={pending}>Save</button>
    </form>
  );
}
```

## Security checklist (every action)

Per [Next.js data security guide](https://nextjs.org/docs/app/guides/data-security):

- [ ] **Authentication** — session verified inside the action
- [ ] **Authorization** — user owns the resource being mutated
- [ ] **Validation** — Zod on all inputs (including hidden fields)
- [ ] **No trust of client IDs** — resolve `user_id` from session, not `formData`
- [ ] **Return minimal data** — don't leak internal rows
- [ ] **Delegate DB** to a server-only data access layer
- [ ] Treat as **direct POST** — actions are reachable without your UI

## CSRF

Server Actions compare `Origin` to `Host` — built-in CSRF for actions. Custom `allowedOrigins` in `next.config.js` when using multiple domains.

## Encryption key (production)

Set persistent `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` (base64 AES-16/24/32 bytes) so action IDs survive rebuilds across instances.

## When **not** to use Server Actions

| Use Route Handler instead |
|---------------------------|
| Webhooks (Square, Stripe) |
| SSE / AI streaming |
| Third-party OAuth callbacks |
| Public REST with non-form clients |
| Cron / background triggers |

## Cache after mutation

```typescript
import { updateTag, revalidateTag } from 'next/cache';

// User expects immediate read-your-writes
updateTag(`profile:${userId}`);

// Eventual consistency OK
revalidateTag('menu-catalog');
```

## References

- [Server Actions](https://nextjs.org/docs/app/getting-started/mutating-data)
- [Data security](https://nextjs.org/docs/app/guides/data-security)
- [serverActions config](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions)
