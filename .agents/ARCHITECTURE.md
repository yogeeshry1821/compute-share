# Architecture

## System shape

Compute Share is currently a single Next.js application backed by PostgreSQL.

```text
Browser
  -> Next.js App Router pages and layouts
  -> server actions / route handlers
  -> Better Auth and Prisma
  -> PostgreSQL
```

The provider agent, scheduler, execution plane, and metering system are future boundaries and do not exist yet.

The proposed next architecture uses separate web and coordinator deployments plus a Rust provider agent. The renter selects a listing and receives access only to an isolated guest, never the provider host. This is a proposal, not implemented architecture; its trust and protocol decisions require ADRs before adding these boundaries.

## Code boundaries

- `src/app/` owns routes, layouts, route handlers, and server actions.
- `src/components/` owns feature UI and reusable visual primitives.
- `src/lib/auth.ts` and `src/lib/auth-client.ts` are the server/client auth boundaries.
- `src/lib/db/` owns database client setup.
- `src/proxy.ts` protects dashboard routes using the Next.js 16 proxy convention.
- `prisma/` owns persisted application schema and migrations.

## Rendering and UI rules

- Default to server components. Add `"use client"` only when browser state, effects, or client-only APIs require it.
- Keep data access and authorization on the server.
- Keep route files focused on composition and move substantial UI into feature components.
- Use Next.js `Link`, never raw JSX anchor tags in this environment.
- The component library is shadcn/ui on Base UI, not Radix. Avoid Radix-specific composition patterns.

## Data and security invariants

- Every protected mutation must derive the user identity from the server-side session.
- Scope reads and writes to the authenticated owner; never trust a client-provided owner ID.
- Validate inputs at the server boundary.
- Treat Prisma schema changes as migration work and describe compatibility or backfill implications.
- Keep secrets server-only and out of tracked files and client bundles.

## Future-boundary guidance

Before adding a provider agent or job execution:

- Write an ADR for the trust model and communication protocol.
- Separate control-plane state from workload execution.
- Define idempotency, heartbeats, timeouts, retries, and terminal job states.
- Threat-model arbitrary workload execution before exposing it beyond a controlled machine.

Update this document when system boundaries or invariants change. Use an ADR when choosing among meaningful alternatives.
