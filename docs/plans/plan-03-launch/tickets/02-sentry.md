# Ticket 02: Sentry Loader Script, errors only

**PRD IDs:** NFR-05, NFR-09
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/launch-scripts.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/adr/0003-third-party-scripts.md`
- `src/app/layout.tsx`
- `src/lib/analytics.ts` (T01's pattern)
- `e2e/flows/launch-scripts.spec.ts` (T01)
- `scripts/check-client-secrets.mjs`
- Sentry's Loader Script docs: https://docs.sentry.io/platforms/javascript/install/loader/ and its data-collected page for the browser SDK
- `docs/PRD.md`: only NFR-05, NFR-09, and any ID they name

## Files Allowed

- `src/app/layout.tsx`
- `src/lib/sentry.ts` (new) and `src/lib/sentry.test.ts` (new)
- `e2e/flows/launch-scripts.spec.ts`
- `.env.example` (new: `NEXT_PUBLIC_SENTRY_LOADER_URL=` with a comment, no value)

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- NFR-05 acceptance 2: reports contain no secrets: `sendDefaultPii` off, no user data, no tracing, no replay. Acceptance 1 is a gate item (a console test error on the preview).
- NFR-09 acceptance 1: no dependency added.
- Ticket detail: the Loader Script's address comes from `NEXT_PUBLIC_SENTRY_LOADER_URL` at build; without it no Sentry tag renders and nothing fails. Its settings are set through `window.sentryOnLoad` before the loader, as Sentry's docs show (ADR 0003).
- Ticket detail: NFR-01 still passes (`pnpm lighthouse`).

## Tests First

1. `sentry.test.ts`: with a loader address the tags are the `sentryOnLoad` setup then the loader with `crossorigin="anonymous"`; the setup turns off default personal data, tracing and replay; without an address there are no tags.
2. `sentry.test.ts`: a blank or non-https address renders no tags.
3. `launch-scripts.spec.ts` error: with the Sentry CDN aborted (and a build that has a test loader address, or the tag injected by a Playwright route, the builder's call), the page works as in T01's blocked test.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD or ADR 0003, a missing fact (for example a Sentry setting the docs do not confirm), or a needed file outside "Files Allowed".
