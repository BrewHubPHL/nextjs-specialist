# nextjs-specialist

[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-compatible-5c4ee5)](https://agentskills.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Next.js 16 + React 19 App Router patterns for AI agents — Server Components, Server Actions, `use cache`, Route Handlers, and OpenNext on Cloudflare Workers. Part of the [BrewHub PHL](https://github.com/brewhubphl) specialist fleet.

## Install

```bash
npx skills add brewhubphl/nextjs-specialist
```

Project-local:

```bash
npx skills add brewhubphl/nextjs-specialist --path .agents/skills
```

## Usage

```
Use the nextjs-specialist skill to secure this Server Action and add proper cache revalidation.
```

```
@nextjs-specialist Should this webhook be a Route Handler or stay in the legacy function adapter?
```

## Layout

```
├── SKILL.md
├── patterns/
│   ├── app-router.md
│   ├── server-components.md
│   ├── server-actions.md
│   ├── use-cache.md
│   ├── route-handlers.md
│   └── deployment-workers.md
├── examples/brew-hub-integration.md
└── scripts/validate-skill.mjs
```

## Related specialists

| Repo | Domain |
|------|--------|
| [supabase-specialist](https://github.com/brewhubphl/supabase-specialist) | Postgres client in RSC/Actions |
| [cloudflare-specialist](https://github.com/brewhubphl/cloudflare-specialist) | Workers bindings, wrangler |
| [capacitor-mobile-specialist](https://github.com/brewhubphl/capacitor-mobile-specialist) | WebView shell around same Next app |

## Book-to-skill

Add chapter summaries under `references/book-summaries/`. Keep `SKILL.md` lean.

## License

MIT — see [LICENSE](LICENSE).
