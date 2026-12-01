<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Compute Share agent instructions

## Project context

Compute Share is a learning-project MVP for sharing idle computers for AI training. The initial scope is one provider and one renter. Build incrementally: finish and validate machines/jobs CRUD before provider agents, scheduling, metering, or billing.

## Stack

- Next.js 16.3.4 App Router with TypeScript and the `src/` directory
- React 19, Tailwind CSS v4, and shadcn/ui New York components built on Base UI (not Radix)
- Phosphor Icons, Better Auth, PostgreSQL, and Prisma
- npm with `package-lock.json`

## Development commands

```bash
npm install
npm run dev       # Uses webpack; do not switch to Turbopack
npm run check     # Fast gate: lint and TypeScript
npm run lint
npm run typecheck
npm run build     # Production build; uses webpack
npm run start
```

Use `npm run check` as the routine code-quality gate. Do not run `npm run build` after every change; builds are reserved for an explicit user request, release preparation, or investigation of a build-only failure.

## Agentic workflow

1. Read `.agents/PRODUCT.md`, `.agents/ARCHITECTURE.md`, and `.agents/CURRENT_STATE.md` before proposing changes. Treat the current-state document as a dated snapshot; verify relevant code and checks before continuing from it.
2. For a small, local change, proceed directly. For work spanning multiple files or involving data, auth, or architecture, create a local execution plan before coding; use `.agents/plans/TEMPLATE.md` when it is available.
3. State assumptions and acceptance criteria in the plan. Keep the plan updated as facts change.
4. Implement the smallest complete vertical slice. Do not bundle unrelated cleanup.
5. Validate using `.agents/QUALITY.md`. Fix failures caused by the change; report unrelated pre-existing failures separately.
6. Update durable documentation when behavior, architecture, commands, or project state changes.
7. End with a concise handoff: outcome, files changed, checks run, and any remaining risks or follow-ups.

Do not create a plan for trivial edits. Plans are working artifacts, not ceremony. Completed plans may remain as an implementation record when they contain useful decisions; otherwise remove them before handoff.

## Important conventions

1. Read the relevant Next.js guide under `node_modules/next/dist/docs/` before changing Next.js APIs or conventions.
2. Never use raw `<a>` tags in JSX. Use Next.js `<Link>` instead.
3. This project uses shadcn components backed by Base UI, not Radix. Do not apply Radix-only `asChild` patterns or wrap triggers in another `<button>`.
4. Keep webpack enabled. Do not switch to Turbopack without a specific reason and validation plan.
5. Use `src/proxy.ts` for the Next.js 16 proxy convention.
6. Keep `page.tsx` files thin; use `src/components/landing/`, `src/components/dashboard/`, and `src/components/ui/` appropriately.
7. Use `@phosphor-icons/react/ssr` in server components and `@phosphor-icons/react` in client components.
8. Preserve the existing warm paper, visible rails, muted copper/amber, Fustat, and DM Mono visual language.
9. Never expose secrets or commit `.env` changes. Use `.env.example` for documentation.
10. Make one coherent change at a time, verify it, and avoid unrelated refactors.

## Database and auth

Use the existing Prisma and Better Auth configuration rather than creating parallel clients. Review schema and migration impact before changing persisted models. Required environment variables are documented in `.env.example` and the README.

## Repository layout

- `src/app/` — routes, layouts, API routes, and server actions
- `src/components/` — feature and reusable UI components
- `src/lib/` — auth, database, and shared utilities
- `src/proxy.ts` — protected-route proxy
- `prisma/` — Prisma schema and database configuration
- `public/` — static assets
- `.agents/` — durable product, architecture, quality, plans, and decision records

When instructions conflict, follow the user's request first, then this file, then existing project documentation. Keep the generated Next.js block above intact.
