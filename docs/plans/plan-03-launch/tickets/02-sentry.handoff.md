# Handoff: ticket 02 Sentry Loader Script, errors only

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-03-launch/tickets/02-sentry.md`
**PRD IDs:** NFR-05, NFR-09

## Read Only These

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/adr/0003-third-party-scripts.md`
- `src/app/layout.tsx`
- `src/lib/analytics.ts` (T01's pattern)
- `e2e/flows/launch-scripts.spec.ts` (T01)
- `scripts/check-client-secrets.mjs`
- Sentry's Loader Script docs: https://docs.sentry.io/platforms/javascript/install/loader/ and its data-collected page for the browser SDK
- `docs/PRD.md`: only NFR-05, NFR-09, and any ID they name

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/app/layout.tsx`
- `src/lib/sentry.ts` (new) and `src/lib/sentry.test.ts` (new)
- `e2e/flows/launch-scripts.spec.ts`
- `.env.example` (new: `NEXT_PUBLIC_SENTRY_LOADER_URL=` with a comment, no value)

## Tests First (in order)

1. `sentry.test.ts`: with a loader address the tags are the `sentryOnLoad` setup then the loader with `crossorigin="anonymous"`; the setup turns off default personal data, tracing and replay; without an address there are no tags.
2. `sentry.test.ts`: a blank or non-https address renders no tags.
3. `launch-scripts.spec.ts` error: with the Sentry CDN aborted (and a build that has a test loader address, or the tag injected by a Playwright route, the builder's call), the page works as in T01's blocked test.

## Done When

- The ticket's Acceptance Criteria, by reference.
- `pnpm check` passes; paste the result lines.
- Your row is appended to `docs/plans/plan-03-launch/evidence.md`.

## Do Not Touch

- `docs/PRD.md`, ADRs, rules, standards, other tickets. `package.json` dependencies (NFR-09). Never read `.env` files; the real loader address is the owner's, set in Vercel.

## Stop And Report If

- Anything here conflicts with the PRD, a fact is missing, or the change needs a file not listed above.

## Progress (updated at each checkpoint)

- Done: nothing yet
- Next: reply with the file list and test list

Reply with your file list and test list, then wait for "go".
