# Next.js Specialist — Navigation Guide

## Structure

```
nextjs-specialist/
├── SKILL.md
├── AGENTS.md
├── patterns/           # Load one file per task
├── anti-patterns.md
├── examples/
├── references/
└── scripts/
```

## Pattern priority

| Priority | Category | Files |
|----------|----------|-------|
| 1 — CRITICAL | Security | `patterns/server-actions.md`, `patterns/route-handlers.md` |
| 2 — CRITICAL | Architecture | `patterns/app-router.md`, `patterns/server-components.md` |
| 3 — HIGH | Caching | `patterns/use-cache.md` |
| 4 — HIGH | Deploy | `patterns/deployment-workers.md` |

## When to apply

- New pages, layouts, or route groups under `app/`
- Server Actions, forms, optimistic UI
- API routes, webhooks, AI streaming
- OpenNext / Cloudflare Workers migration or preview
