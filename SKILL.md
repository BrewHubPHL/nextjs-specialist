---
name: nextjs-specialist
description: Next.js 16 App Router, React 19 Server Components, Server Actions, use cache, Route Handlers, and Workers/OpenNext deployment patterns.
version: "1.0.0"
tags:
  - nextjs
  - react-19
  - app-router
  - server-actions
  - server-components
  - opennext
when_to_use:
  - Building or refactoring App Router pages, layouts, and route groups
  - Implementing Server Actions, forms, or useActionState flows
  - Choosing Server Components vs Client Components
  - Configuring use cache, revalidateTag, updateTag, or Suspense boundaries
  - Writing Route Handlers for webhooks, streaming, or third-party APIs
  - Deploying Next.js to Cloudflare Workers via OpenNext
invocation_examples:
  - "Refactor this page to Server Components with correct Suspense boundaries"
  - "Secure this Server Action — auth, Zod, and cache revalidation"
  - "When should this be a Route Handler vs a Server Action?"
  - "Configure use cache for this menu fetch without stale checkout totals"
  - "Prep this Next.js app for OpenNext on Cloudflare Workers"
disable-model-invocation: true
---

# Next.js Specialist

Production guidance for **Next.js 16** + **React 19** App Router stacks. Optimized for sovereign deployments (self-hosted, Cloudflare Workers, hybrid API bridges) where the server — not the client or LLM — owns business truth.

## Overview

Next.js 16 shifts caching to **opt-in** (`'use cache'`), stabilizes Server Actions, and pairs with React 19.2 (View Transitions, `<Activity>`, `useEffectEvent`). Agents using this skill should default to:

1. **Server Components** unless browser APIs, hooks, or event handlers require `'use client'`.
2. **Server Actions** for mutations initiated from the UI; **Route Handlers** for webhooks, streaming SSE, and non-form HTTP contracts.
3. **Progressive disclosure** — load one `patterns/*.md` file per task.

### Progressive disclosure map

| Need | Load |
|------|------|
| Routing, layouts, RSC defaults | `patterns/app-router.md` |
| RSC vs client split | `patterns/server-components.md` |
| Forms, mutations, `useActionState` | `patterns/server-actions.md` |
| `'use cache'`, revalidation | `patterns/use-cache.md` |
| `/api/*`, webhooks, streaming | `patterns/route-handlers.md` |
| OpenNext / Workers deploy | `patterns/deployment-workers.md` |
| Mistakes | [anti-patterns.md](anti-patterns.md) |
| Abstract product wiring | [examples/brew-hub-integration.md](examples/brew-hub-integration.md) |
| Official links | [references/official-docs-links.md](references/official-docs-links.md) |

---

## Core Principles

### 1. Server-first rendering

Fetch on the server. Pass serializable props to client islands. Keep bundles small — every `'use client'` boundary ships JS to the browser.

### 2. Mutations are POST endpoints

Server Actions are **public POST handlers**. Treat every action like an API route: authenticate, authorize, validate with Zod, then mutate. CSRF protection is built-in for actions; Route Handlers need explicit care.

### 3. Cache is opt-in (Next.js 16)

Implicit fetch caching from Next.js 13–14 is gone. Use `'use cache'` deliberately for **catalog/config** reads — never for prices, cart totals, inventory, or permission state without server revalidation.

### 4. `import 'server-only'` at trust boundaries

Data access layers, service-role clients, and pricing modules must never land in client bundles. Use `server-only` in modules that touch secrets.

### 5. Preview ≠ dev

`next dev` runs in Node.js. Production on Cloudflare Workers runs `workerd`. Use `opennextjs-cloudflare preview` before shipping Worker-specific behavior.

---

## Best Practices

| Area | Practice |
|------|----------|
| Forms | `useActionState` + Zod + field-level errors |
| Dynamic routes | Validate `params` / `searchParams` (Zod) — folders with `[param]` are user input |
| Streaming AI | Route Handler + `streamText` / SSE; rate-limit before model call |
| Images | `next/image` with remote patterns allowlisted |
| Env | `NEXT_PUBLIC_*` only for truly public values; secrets server-only |
| Multi-surface | Same Next.js app serves web + Capacitor WebView — test safe-area CSS separately (`capacitor-mobile-specialist`) |

### Cache invalidation vocabulary (Next.js 16)

| API | Use when |
|-----|----------|
| `revalidateTag` | Stale-while-revalidate; eventual consistency OK |
| `updateTag` | Read-your-writes after user mutation (profile, settings) |
| `refresh()` | Uncached dynamic slices (notification counts, live metrics) |

---

## Common Pitfalls

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Secret in client bundle | Imported service module in `'use client'` | `server-only` + move to Server Action |
| Stale menu but fresh prices broken | Cached money path | Never `'use cache'` pricing; recompute server-side |
| Action works in dev, 403 in prod | `allowedOrigins` / encryption key drift | Set `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` |
| Layout flash on nav | Missing `<Activity>` or Suspense | Boundaries per dynamic slice |
| Worker deploy fails | Missing `nodejs_compat` | `wrangler.jsonc` flags + `compatibility_date` |

Full list: [anti-patterns.md](anti-patterns.md).

---

## BrewHub Integration

Public skill — **abstract patterns only**. See [examples/brew-hub-integration.md](examples/brew-hub-integration.md).

### Sovereignty alignment

- Prefer **portable** Route Handlers and Server Actions that run on Workers post-OpenNext — avoid Node-only APIs without `nodejs_compat` guards.
- **Kill switch**: features that require a single vendor's edge runtime with no self-host path get flagged.
- **Vertical integration**: Next.js owns UI + customer-facing API routes; money-path handlers may proxy to a dedicated API Worker — SSOT stays server-side.

### Kill switches

Escalate when proposals:

- Trust client-supplied prices, totals, or `customer_id` in Server Actions
- Skip auth inside Server Actions ("it's only called from our form")
- Cache personalized or financial data with `'use cache'`
- Add `middleware.ts` Node APIs on Workers (use `proxy.ts` patterns; see deployment doc)

---

## Integration Patterns with Other Specialists

| Partner skill | Handoff |
|---------------|---------|
| `supabase-specialist` | Cookie-bound server client in RSC/Actions; service role server-only |
| `cloudflare-specialist` | OpenNext config, Durable Objects cache, Worker env bindings |
| `python-ai-agents-specialist` | HMAC-signed bridge from Route Handlers; Python never talks to WebView directly |
| `capacitor-mobile-specialist` | Same build artifact; native shell, safe areas, push — no second Next app |
| `security-specialist` | Server Action auth audits, CSRF on custom Route Handlers |
| `netlify-functions` / legacy | Existing handlers may serve via Worker adapter — modify in place, don't duplicate |

---

## Onboarding for Book-to-Skill Outputs

Chapter summaries go in `references/book-summaries/`. Promote durable rules to `patterns/`; mistakes to `anti-patterns.md`. Run `node scripts/validate-skill.mjs` before PR.

Template: [references/book-summaries/README.md](references/book-summaries/README.md).
