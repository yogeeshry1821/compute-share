# Current implementation state

Updated 2026-12-02 after adding fixed session expiry. Browser workflows were not exercised end to end.

## Implemented in code

- Public landing page; email/password sign-up and sign-in using Better Auth.
- Dashboard shell and protected `/dashboard/*` routes via `src/proxy.ts`.
- Machine list, creation, deletion, and manual online/offline toggle. Machine actions derive the user from the server session and scope reads and writes to that user.
- New machines start offline. Toggling online sets `lastSeenAt`; toggling offline clears it. This toggle does not represent a real provider heartbeat or available compute.
- Job draft creation, listing, editing, and deletion with server-side session ownership checks and input validation. Drafts have a title and optional description; they do not schedule or execute work.
- Owner-scoped offer draft creation, editing, and deletion for an existing machine. Each draft records requested vCPU, RAM, disk, indicative hourly rate, and a future guest internet preference. CPU and RAM cannot exceed the machine's self-entered values. These values are not agent verified.
- Renter browse route queries only verified, available listings with recent machine presence. No current action can verify or publish an offer; no booking is enabled, so the page shows an empty state.
- Human sessions are resolved through a shared server helper. Machine, job, and offer actions still scope records to the signed-in user ID. The same account can act as provider and renter; there are no exclusive role labels.
- Platform admin access uses an explicit revocable grant in `admin_grant`. `/dashboard/admin` checks the live grant on the server and shows grant audit events. A trusted database operator can grant or revoke access with `scripts/admin-access.mjs`; no account is appointed automatically or through public sign-up.
- Better Auth sessions have a fixed 24-hour lifetime from login with session refresh disabled. The browser signs out and returns to login at the deadline. Protected dashboard requests and application mutation helpers also reject sessions older than 24 hours, including sessions issued before this setting changed.
- Manual sign-out from the dashboard and both landing navigation layouts uses the Better Auth client method, which sends the JSON request the endpoint expects.

Machine detail editing is not implemented. Profile and billing routes display placeholder content. There is no provider agent or paired device identity, reservation, coordinator, isolated guest, remote access, scheduler, workload execution, metering, or billing implementation.

## Database snapshot

The configured local PostgreSQL database was reachable. The additive listing and admin-grant migrations were applied and the Prisma client regenerated. `admin_grant` and `admin_audit` add operator access without changing existing user, machine, job, or listing rows. Live record counts and account details are intentionally omitted from this public document.

## Validation state

- `npm run check` passes lint and TypeScript after the session expiry slice.
- The listing migration deployed successfully and Prisma client generation succeeded. Auth, machine, job, and offer UI flows have not been exercised end to end in a browser during this slice.

## Next milestone

Validate signed-out and non-admin denial, operator access, and machine, job, and offer workflows in the browser. Inventory the candidate provider PC's OS edition, virtualization support, CPU, RAM, disk, GPU, and network constraints; choose one eligible CPU-only guest backend. Then design agent enrollment and verified presence. Keep listings unbookable until isolation and session authorization are implemented.
