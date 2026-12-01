# Agent workspace

This directory is the durable working memory for human and AI contributors. Keep it concise and update it only when information should survive beyond one conversation.

## Contents

- `CURRENT_STATE.md` — dated implementation, database, and validation snapshot
- `PRODUCT.md` — product goals, scope, current state, and product constraints
- `ARCHITECTURE.md` — system shape, boundaries, and important technical decisions
- `QUALITY.md` — validation matrix and definition of done
- `plans/` — execution plans for non-trivial work
- `decisions/` — architecture decision records (ADRs) for consequential choices

## Working loop

1. Orient: read `AGENTS.md` and the relevant files in this directory.
2. Plan: define the outcome and acceptance criteria for non-trivial work.
3. Execute: deliver one coherent vertical slice at a time.
4. Verify: run the checks required by `QUALITY.md` and inspect user-visible behavior when applicable.
5. Preserve memory: update product or architecture context only when the repository's durable truth changed.
6. Handoff: summarize results, checks, and unresolved risks.

Avoid copying transient chat history here. The repository and its tests are the source of truth; these documents explain intent and boundaries that code alone does not make obvious.
