# Glossary

| Term | Definition |
|------|------------|
| **App Router** | Next.js routing system under `app/` with layouts, RSC, and nested segments |
| **RSC** | React Server Component — renders on server, no client JS by default |
| **Server Action** | `'use server'` async function invokable from client — effectively a POST endpoint |
| **Route Handler** | `route.ts` exporting GET/POST/… — raw HTTP control |
| **use cache** | Next.js 16 opt-in directive for persistent composable caching; needs `cacheComponents: true` |
| **PPR** | Partial Prerendering — static shell + dynamic holes |
| **OpenNext** | Adapter building Next.js for AWS/Cloudflare runtimes |
| **workerd** | Cloudflare Workers JavaScript runtime (not Node.js) |
| **proxy.ts** | Next.js 16 request interceptor; renamed `middleware.ts`. Always runs on the Node.js runtime, not edge |
| **updateTag** | Cache API for read-your-writes after user mutations; Server Actions only |
| **after()** | Next.js API to run work after response is sent |
| **Client island** | Small `'use client'` subtree in a Server Component page |
