# Route Handlers

**Impact:** CRITICAL  
**Tags:** route-handlers, api, webhooks, streaming

## File convention

```
app/api/chat/route.ts    → POST /api/chat
app/api/health/route.ts  → GET /api/health
```

Export named HTTP functions: `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`.

## Webhook handler shape

```typescript
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('x-provider-signature');

  if (!verifySignature(body, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(body);
  await processWebhookEvent(event); // idempotent, advisory locks in DB

  return NextResponse.json({ received: true });
}
```

**Always** verify signatures before parsing trusted fields. Recompute totals server-side — never trust webhook amounts alone.

## Streaming (AI / SSE)

```typescript
import { streamText } from 'ai';

export async function POST(req: Request) {
  const session = await verifySession(req);
  if (!session) return new Response('Unauthorized', { status: 401 });

  await checkRateLimit(session.user.id);

  const { messages } = await req.json();
  const result = streamText({ model, messages, tools });

  return result.toUIMessageStreamResponse();
}
```

Rate-limit **before** `streamText()`. Sanitize input before model call.

## Auth patterns

| Pattern | Use |
|---------|-----|
| Cookie session (`@supabase/ssr`, Auth.js) | Customer/staff UI APIs |
| Bearer JWT | Mobile/native API calls |
| HMAC header | Service-to-service (Python brain, internal workers) |
| Shared secret query param | Avoid — prefer HMAC headers |

## CSRF on Route Handlers

Unlike Server Actions, Route Handlers accepting cookies on `POST` may need explicit CSRF tokens or SameSite cookie strategy for browser-initiated calls.

## `after()` for non-blocking work

```typescript
import { after } from 'next/server';

export async function POST(req: Request) {
  const response = await handleChat(req);

  after(async () => {
    await enqueueShadowExtraction(...);
  });

  return response;
}
```

`after()` runs once response is sent — good for analytics, memory extraction. **Not** for payment finality.

## Runtime

On Cloudflare Workers via `@opennextjs/cloudflare`, the edge runtime is **not supported**. Don't add `export const runtime = 'edge'`; remove it if present. Routes use the default Node.js runtime, and Node APIs work through `nodejs_compat` (see `deployment-workers.md`). Cache Components also rejects any `runtime` segment export.

## References

- [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Security in Server Components & Actions](https://nextjs.org/blog/security-nextjs-server-components-actions)
