# Deployment — Cloudflare Workers (OpenNext)

**Impact:** HIGH  
**Tags:** opennext, workers, wrangler, preview

Sourced from [Cloudflare Next.js framework guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) and OpenNext adapter docs.

## Quick start

```bash
npm create cloudflare@latest -- my-app --framework=next
```

## Scripts (package.json)

```json
{
  "scripts": {
    "dev": "next dev",
    "preview": "opennextjs-cloudflare build && opennextjs-cloudflare preview",
    "deploy": "opennextjs-cloudflare build && opennextjs-cloudflare deploy",
    "cf-typegen": "wrangler types --env-interface CloudflareEnv cloudflare-env.d.ts"
  }
}
```

| Command | Runtime | When |
|---------|---------|------|
| `next dev` | Node.js | Daily development — fast HMR |
| `preview` | `workerd` | Pre-deploy integration tests |
| `deploy` | Workers | Production |

**Never** ship Worker-only behavior tested only with `next dev`.

## wrangler.jsonc essentials

```jsonc
{
  "main": ".open-next/worker.js",
  "compatibility_date": "2026-06-05",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": ".open-next/assets",
    "binding": "ASSETS"
  }
}
```

- `nodejs_compat` + `compatibility_date >= 2024-09-23` required for `@opennextjs/cloudflare`
- Keep `@opennextjs/cloudflare` >= 1.3.0 (SSRF CVE fixed in 1.3.0)

## open-next.config.ts

```typescript
import { defineCloudflareConfig } from '@opennextjs/cloudflare';

export default defineCloudflareConfig();
// Caching: https://opennext.js.org/cloudflare/caching
```

## Feature support matrix (verify current docs)

| Feature | Workers via OpenNext |
|---------|---------------------|
| App Router | Supported |
| Server Actions | Supported |
| `'use cache'` | Supported (experimental in Next) |
| PPR | Supported (experimental) |
| Image optimization | Via Cloudflare Images |
| Node.js in Middleware | Not yet supported |

Hand off binding details (KV, R2, Durable Objects) to `cloudflare-specialist`.

## Environment variables

Workers Builds needs both `NEXT_PUBLIC_*` and server secrets in **Build Variables and secrets** so SSG/inlining works at build time.

See [OpenNext env vars guide](https://opennext.js.org/cloudflare/howtos/env-vars).

## Hybrid architecture note

A common sovereign pattern:

- **Next.js on Workers** — UI + customer Route Handlers
- **Dedicated API Worker** — money-path handlers adapted from legacy functions
- **Python on Coolify** — staff agents behind Access + HMAC

Next.js Route Handlers proxy to the API Worker; SSOT remains server-side. See `examples/brew-hub-integration.md`.

## References

- [Cloudflare Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- [OpenNext Cloudflare](https://opennext.js.org/cloudflare)
