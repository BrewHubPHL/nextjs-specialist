# Deployment — Cloudflare Workers (OpenNext)

**Impact:** HIGH  
**Tags:** opennext, workers, wrangler, preview

Sourced from the [Cloudflare OpenNext guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) and the [OpenNext adapter docs](https://opennext.js.org/cloudflare).

> **Framing (2026-11):** Cloudflare now recommends **vinext** (a Vite plugin that reimplements the Next.js API, in beta) for *new* Next.js apps on Workers. It keeps the OpenNext guide for maintaining existing OpenNext apps. Stay on OpenNext deliberately when you have an existing production app with R2/DO caches and an edge router wrapped around it. This file covers OpenNext.

## Quick start (new project, generic)

```bash
npm create cloudflare@latest -- my-app --framework=next
```

This may now scaffold vinext rather than OpenNext; Wrangler's automatic configuration also picks vinext for Next.js projects. To use OpenNext, follow the OpenNext guide and configure the adapter manually.

## Scripts (package.json, generic OpenNext app)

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

If a custom Worker wraps the OpenNext worker (an edge router), `opennextjs-cloudflare preview` runs only the inner OpenNext worker, so it skips the wrapper's gates. To exercise the full path locally, build with OpenNext and then run `wrangler dev` against the real `wrangler.jsonc`. Unit-test each gate of the wrapper on its own.

## wrangler.jsonc essentials (generic)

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

### Wrapping OpenNext in an edge router

A Worker can wrap the OpenNext worker in **one** Worker. Then `main` is your own entry file, not `.open-next/worker.js`, and request gates (geo-block, CORS, auth gates, CSP nonce) run **before** OpenNext, with response headers stamped **after**. Leave `assets.run_worker_first` unset when you can: prerendered pages and static files are then served without booting the isolate. If the OpenNext DO revalidation queue is used, add the `WORKER_SELF_REFERENCE` service binding it requires. The OpenNext cache bindings (`NEXT_INC_CACHE_R2_BUCKET`, `NEXT_TAG_CACHE_DO_SHARDED`, `NEXT_CACHE_DO_QUEUE`, `NEXT_CACHE_DO_PURGE`) are adapter conventions: don't rename them.

## open-next.config.ts

Minimal (generic):

```typescript
import { defineCloudflareConfig } from '@opennextjs/cloudflare';

export default defineCloudflareConfig();
// Caching: https://opennext.js.org/cloudflare/caching
```

A bare config is fine for a static site. Anything using ISR or on-demand revalidation (`revalidateTag` / `revalidatePath`) needs an incremental cache, a tag cache and a queue (see the OpenNext caching guide). A production shape:

```typescript
import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';
import { withRegionalCache } from '@opennextjs/cloudflare/overrides/incremental-cache/regional-cache';
import doShardedTagCache from '@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache';
import doQueue from '@opennextjs/cloudflare/overrides/queue/do-queue';

export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(r2IncrementalCache, { mode: 'long-lived' }),
  tagCache: doShardedTagCache({ baseShardSize: 4 }),
  queue: doQueue, // ISR revalidation: de-dupe + bounded concurrency
});
```

KV is deliberately avoided for the tag cache (eventually consistent). When `unstable_cache` and `revalidateTag` are in use they depend on this config; the tag cache is what makes a tag bust visible across isolates.

## Feature support matrix (verify current docs)

| Feature | Workers via OpenNext |
|---------|---------------------|
| App Router | Supported |
| Server Actions | Supported (see [server-actions.md](server-actions.md)) |
| `'use cache'` | Supported (requires `cacheComponents: true` in Next 16) |
| PPR | Supported (via `cacheComponents` in Next 16) |
| Image optimization | Via Cloudflare Images (`IMAGES` binding) |
| Node.js middleware (`proxy.ts`) | Supported, **experimental**, in `@opennextjs/cloudflare` 1.20.3+; requires `nodejs_compat`. Check the adapter changelog for later fixes (the docs' feature list may lag) |
| `runtime = 'edge'` | Not supported — use the default Node.js runtime |

In `proxy.ts`, use only Node APIs that `workerd` supports under `nodejs_compat`. The adapter bundles the middleware statically, so no filesystem access or runtime `require()`.

Hand off binding details (KV, R2, Durable Objects) to `cloudflare-specialist`.

## Environment variables

Workers Builds needs both `NEXT_PUBLIC_*` and server secrets in **Build Variables and secrets** so SSG/inlining works at build time.

See [OpenNext env vars guide](https://opennext.js.org/cloudflare/howtos/env-vars).

## Hybrid architecture note

A common sovereign pattern:

- **Next.js on Workers** — UI + Route Handlers
- **Dedicated API Worker** — an existing handler layer adapted from legacy functions
- **Python on Coolify** — staff agents behind Access + HMAC

Keep money-path invariants in the API layer; Route Handlers that call into it do so server-side.

## References

- [Cloudflare OpenNext guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) (existing OpenNext apps)
- [Cloudflare Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) (vinext, new apps)
- [OpenNext Cloudflare](https://opennext.js.org/cloudflare)
- [`@opennextjs/cloudflare` changelog](https://github.com/opennextjs/opennextjs-cloudflare/blob/main/packages/cloudflare/CHANGELOG.md)
