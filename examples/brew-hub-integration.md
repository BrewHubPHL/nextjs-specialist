# BrewHub Integration (Abstract)

Multi-surface commerce + AI stack where **Next.js owns the customer UI and the safety gate** for chat — not money finality or raw database authority.

## Layer map

```
Capacitor WebView ──▶ Next.js (same build as web)
                         │
                         ├─ RSC pages (menu, ops UI)
                         ├─ Server Actions (profile, non-money mutations)
                         ├─ POST /api/chat (streamText + tools + safety gates)
                         └─ after() → background extraction queue
                                    │
                         API Worker ◀┘ (money path, webhooks — optional split)
                                    │
                              Postgres (SSOT)
```

## Tri-state boundary

| Layer | Next.js responsibility |
|-------|---------------------|
| UI | RSC + client islands; zero-trust props (no client prices) |
| Customer API | Route Handlers: chat SSE, manager reads, native-friendly JSON |
| Money path | Prefer dedicated API Worker handlers — Next.js proxies, doesn't reimplement pricing |
| Python brain | HMAC-signed internal calls only; never customer-facing |

## Chat route pattern (illustrative)

```typescript
// app/api/chat/route.ts — shape only; no live secrets
export async function POST(req: Request) {
  const session = await verifyCustomerSession(req);
  if (!session) return new Response('Unauthorized', { status: 401 });

  if (!(await checkRateLimit(session.user.id))) {
    return new Response('Rate limited', { status: 429 });
  }

  const input = await req.json();
  if (allergenGateBlocks(input)) {
    return refusalResponse(); // pre-LLM kill switch
  }

  const menu = await getCachedMenu(); // 'use cache' — catalog only
  const system = injectContextReminder(menu, session);

  const result = streamText({
    model,
    system,
    messages: sanitize(input.messages),
    tools: createCommerceTools(session), // anon read / writer insert — supabase-specialist
  });

  // mid-stream scrubber wraps response in production stacks

  after(() => enqueuePreferenceExtraction(session, input));

  return result.toUIMessageStreamResponse();
}
```

## Server Action vs API Worker

| Concern | Where |
|---------|-------|
| Update display name | Server Action |
| Calculate checkout total | API Worker / pricing handler — **never** Server Action trusting client line items |
| Square webhook | API Worker Route Handler |
| Manager dashboard stats | Next.js Route Handler or Server Component fetch |

## Caching split

- `'use cache'`: menu catalog, store hours, static prompts fragments
- **Never cache**: cart, personalized loyalty balance, permission flags
- `updateTag` after user profile mutations

## Capacitor note

Same Next.js artifact serves web and native. No second React app. Native concerns (push, safe area) → `capacitor-mobile-specialist`.

## Kill switches

Escalate proposals that:

- Move pricing math into Server Actions from client line items
- Disable chat safety gates for "faster iteration"
- Cache user-specific financial state for Lighthouse scores

## Private overrides

Table names, HMAC env keys, and exact route paths → `brew-hub-overrides/` in a private repo layered on this skill.
