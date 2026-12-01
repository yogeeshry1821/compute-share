# ADR-001: Rental trust boundary

Status: accepted
Date: 2026-12-01

## Context

The renter needs interactive compute access on a provider-owned PC. The renter may run untrusted software, while the provider retains their own host data and home network. A secure network handshake authenticates peers but does not isolate code running on the same operating system.

## Decision

- A rental grants access to a fresh, provider-approved guest VM, never to the provider host OS, host credentials, local files, home LAN, or agent control plane.
- The provider chooses resource limits and supported guest capabilities. A machine can publish a rentable offer only after an installed agent verifies a supported isolation backend and the offered resources.
- The first implementation stores offer drafts but cannot activate a rental, issue a session credential, or open a guest gateway. No manually entered machine specification proves availability or VM eligibility.
- The provider remains trusted with physical control of the host. We will not claim that an ordinary VM hides renter data from a malicious provider. Confidential compute would require a separate design and compatible hardware.
- A future session protocol must bind a renter, reservation, enrolled machine, guest instance, permitted access, expiry, and per-session keys. Use a reviewed cryptographic protocol; do not invent handshake cryptography.

## Alternatives considered

- Give the renter host remote desktop or shell access: rejected because network authentication does not protect provider files, credentials, or LAN from a renter with host privileges.
- Run renter code in an unprivileged host process: rejected for interactive full-access rentals because process permissions alone are an inadequate boundary for arbitrary software on heterogeneous personal PCs.
- Use one VM backend on every OS: rejected because hypervisor, OS edition, GPU, and hardware requirements differ.

## Consequences

- Positive: the product has a clear access boundary and can reject unsupported PCs honestly.
- Negative: old machines without adequate virtualization cannot offer full-access rentals, and VM overhead must be measured separately from the Rust agent.
- Follow-up: ADRs for enrollment credentials, lease/handshake protocol, relay/direct transport, guest image lifecycle, and data retention must precede remote-access implementation. Independent security review is required before public untrusted rentals.
