# Quality gates

## Required for every code change

Run:

```bash
npm run check
```

This runs ESLint and TypeScript without emitting files.

## Production builds are opt-in

Do not run a production build as a routine per-change check. It is comparatively expensive and produces noisy output. Run it only when:

- the user explicitly requests a build;
- preparing a release or deployment; or
- diagnosing a failure that appears only in production compilation or bundling.

```bash
npm run build
```

## Targeted verification

- UI changes: inspect affected desktop and narrow/mobile states and check loading, empty, error, and success states when relevant.
- Auth changes: verify signed-out denial, signed-in success, and user ownership boundaries.
- Database changes: inspect the migration, verify generated Prisma behavior, and test existing-data compatibility.
- Server actions/API changes: exercise success, invalid input, unauthorized access, and expected failure behavior.
- Bug fixes: reproduce the bug first when practical, then verify the same path after the fix.

## Definition of done

- Acceptance criteria are met with no known regression in the touched workflow.
- Relevant automated checks pass.
- User-visible behavior has been inspected when automation does not cover it.
- No secrets, debug output, generated build artifacts, or unrelated edits are included.
- Durable documentation reflects changed commands, architecture, behavior, or project state.
- The handoff reports what was verified and clearly identifies anything that was not.

There is not yet an automated test suite. Add focused tests alongside new logic when a suitable test runner is introduced; do not claim test coverage that does not exist.
