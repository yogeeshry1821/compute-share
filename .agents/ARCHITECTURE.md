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

Provider offer drafts are stored in the `listing` table, one per existing machine. Authenticated owners can edit or remove drafts. The renter browse query requires an available listing, a verification timestamp, and recent machine presence; no current web action can set an offer available or verified. The manual machine online toggle is not proof of agent presence. Booking remains disabled.

Better Auth identifies a human account. Provider and renter access is contextual: machine and offer actions check owner user ID, and future rental access will check reservation ownership. `admin_grant` is a separate, revocable platform operator grant. The admin page checks it against the database on each request; public sign-up cannot assign it. `admin_audit` records trusted database-operator grant changes. See `decisions/ADR-002-human-authorization.md`.

The provider agent, coordinator, guest execution plane, and metering system are future boundaries and do not exist yet.

The proposed next architecture uses separate web and coordinator deployments plus a Rust provider agent. The renter selects a listing and receives access only to an isolated guest, never the provider host. The trust boundary is recorded in `decisions/ADR-001-rental-trust-boundary.md`; identity, protocol, transport, and VM backend decisions still need ADRs before adding these boundaries.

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

- Write ADRs for device enrollment, communication protocol, transport, and isolation backend, building on ADR-001 and ADR-002.
- Separate control-plane state from workload execution.
- Define idempotency, heartbeats, timeouts, retries, and terminal job states.
- Threat-model arbitrary workload execution before exposing it beyond a controlled machine.

Update this document when system boundaries or invariants change. Use an ADR when choosing among meaningful alternatives.
