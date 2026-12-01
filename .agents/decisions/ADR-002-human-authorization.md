# ADR-002: Human account authorization

Status: accepted
Date: 2026-12-01

## Context

Better Auth identifies signed-in people, while machine and offer ownership is already stored by user ID. Rentals require distinct provider, renter, admin, and device permissions. Existing accounts have no role field.

## Decision

- Provider and renter are contextual capabilities of one human account. A person may own a machine and rent from another provider. Server operations check machine ownership or reservation ownership rather than a permanent provider/renter label.
- Platform admin is a separate, explicit database grant. No sign-up or first-user rule assigns it. The current admin page checks the live grant on the server and exposes only grant audit information.
- A trusted database operator appoints or revokes admins with `scripts/admin-access.mjs`. The database credential authenticates that operation, and the change is logged in `admin_audit`. The script prevents revoking the last active admin. It is not exposed as a web action.
- An enrolled provider PC will use a separate device identity. Existing `Machine.publicKey` and `Machine.secretKey` fields are not an enrollment mechanism. No device private key should be stored in the application database.
- Email verification is not enforced on existing accounts in this slice. Before public pairing or billable reservations, decide verification and recovery rules; database-operator grant of an existing account is currently a deliberate trust action.

## Alternatives considered

- Exclusive provider and renter roles: rejected because the same person may legitimately do both and these labels do not establish resource ownership.
- Admin flag set at public sign-up or granted to the first account: rejected because anyone could claim platform privileges.
- Admin access based only on route hiding or a session claim: rejected because each privileged request must check current server-side grant state.

## Consequences

- Existing users and drafts remain unchanged by the additive grant migration.
- Database operators with privileged credentials can appoint admins; protect and audit those credentials outside the app. The current app audit identifies the operator class, not an individual human. Production operator attribution needs a stronger operational identity path.
- Device enrollment, reservation authorization, session lease, account suspension, and email recovery need separate designs before rentals can start.
