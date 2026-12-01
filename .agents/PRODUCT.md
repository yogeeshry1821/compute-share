# Product context

## Mission

Compute Share explores a marketplace where owners can make idle computers available for AI workloads and renters can run jobs on that capacity.

The proposed marketplace flow is renter-selected machine listings and time-bounded access to a provider-approved isolated guest environment. The provider chooses what resources to share; the renter never receives access to the provider's host OS. The detailed proposal remains a local working plan under `.agents/plans/` until its security decisions are accepted and recorded in architecture decisions.

## Current product stage

This is a learning-project MVP, not a production marketplace. The validation target is deliberately narrow: one provider, one renter, and a trustworthy end-to-end workflow before introducing marketplace scale.

## Current capabilities

For the dated implementation and database audit, see `CURRENT_STATE.md`.

- Public landing page
- Email/password sign-up and sign-in through Better Auth
- Protected dashboard shell
- Machine creation, deletion, and online/offline status changes
- Job draft creation, listing, editing, and deletion
- Provider offer drafts per machine, with requested CPU, RAM, disk, indicative price, and guest internet preference
- Renter browse page, currently empty until offers are verified by a future provider agent
- Explicit platform operator grant and protected administration page; provider and renter use the same account identity
- Placeholder routes for profile and billing

## Near-term sequence

1. Validate machine, job, and offer draft workflows end to end. The lint and TypeScript gate now passes.
2. Inventory candidate hardware and resolve device enrollment, eligible isolation backends, and secure session design in ADRs. Human authorization and the host/guest trust boundary are recorded in ADR-002 and ADR-001.
3. Build provider enrollment, verified listings, reservations, and a narrow two-PC guest-access pilot.
4. Expand supported hardware and add metering/billing only after session lifecycle and isolation are reliable.

## Non-goals for the current stage

- Multi-provider marketplace optimization
- Public untrusted rentals before isolation and independent security review
- Automated payouts or complex billing
- Broad cloud orchestration
- Premature abstractions for hypothetical scale

## Product principles

- Prefer a complete narrow workflow over broad partial functionality.
- Make machine and job state explicit and understandable.
- Treat authentication, authorization, secrets, and workload execution as security boundaries.
- Do not present simulated or placeholder behavior as production-ready capability.

Update this file when product scope or sequencing changes. Keep detailed feature requirements in the relevant execution plan.
