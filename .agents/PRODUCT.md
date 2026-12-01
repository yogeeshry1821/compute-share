# Product context

## Mission

Compute Share explores a marketplace where owners can make idle computers available for AI workloads and renters can run jobs on that capacity.

## Current product stage

This is a learning-project MVP, not a production marketplace. The validation target is deliberately narrow: one provider, one renter, and a trustworthy end-to-end workflow before introducing marketplace scale.

## Current capabilities

For the dated implementation and database audit, see `CURRENT_STATE.md`.

- Public landing page
- Email/password sign-up and sign-in through Better Auth
- Protected dashboard shell
- Machine creation, deletion, and online/offline status changes
- Job draft creation, listing, editing, and deletion
- Placeholder routes for profile and billing

## Near-term sequence

1. Validate machine and job CRUD together as one coherent dashboard workflow.
2. Design the provider agent and heartbeat protocol.
3. Add scheduling and real execution.
4. Add metering and billing only after execution semantics are stable.

## Non-goals for the current stage

- Multi-provider marketplace optimization
- Production-grade workload isolation
- Automated payouts or complex billing
- Broad cloud orchestration
- Premature abstractions for hypothetical scale

## Product principles

- Prefer a complete narrow workflow over broad partial functionality.
- Make machine and job state explicit and understandable.
- Treat authentication, authorization, secrets, and workload execution as security boundaries.
- Do not present simulated or placeholder behavior as production-ready capability.

Update this file when product scope or sequencing changes. Keep detailed feature requirements in the relevant execution plan.
