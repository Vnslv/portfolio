# Ticket 01: Vercel Web Analytics script tag

**PRD IDs:** NFR-06, NFR-09
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/launch-scripts.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/adr/0003-third-party-scripts.md`
- `docs/adr/0002-desktop-layer.md` (the head scripts)
- `src/app/layout.tsx`
- `src/lib/view.ts` (how a head script is kept as a tested constant)
- `playwright.config.ts`
- `e2e/flows/site-views.spec.ts` (how a route is blocked)
- Vercel's HTML quickstart: https://vercel.com/docs/analytics/quickstart?framework=html
- `docs/PRD.md`: only NFR-06, NFR-09, and any ID they name

## Files Allowed

- `src/app/layout.tsx`
- `src/lib/analytics.ts` (new) and `src/lib/analytics.test.ts` (new)
- `e2e/flows/launch-scripts.spec.ts` (new)
- Test-only changes to existing E2E flows, only if the new tag breaks one; record each in the plan round

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- NFR-06 acceptance 2: the page works normally when analytics is blocked. NFR-06 acceptance 1 is a gate item (dashboard).
- NFR-09 acceptance 1: no dependency added; `node scripts/check-deps.mjs` passes.
- Ticket detail: the tag is the deferred `/_vercel/insights/script.js` from Vercel's HTML quickstart, in both views, page views only (ADR 0003). No cookie is set (PRIV-01 acceptance 4 depends on it).
- Ticket detail: NFR-01 still passes (`pnpm lighthouse`).

## Tests First

1. `analytics.test.ts`: the tag points at `/_vercel/insights/script.js`, is deferred, and carries no visitor data.
2. `launch-scripts.spec.ts` happy: the page requests the analytics script once, in the page view at 390 px and the desktop view at 1280 px.
3. `launch-scripts.spec.ts` error: with `/_vercel/insights/*` aborted, all five sections show, the terminal answers `help`, the view switch works, and no error reaches `pageerror`.
4. `launch-scripts.spec.ts`: after load the page has no cookies (`context.cookies()` is empty).

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD or ADR 0003, a missing fact, a needed file outside "Files Allowed", or an existing flow that fails because the analytics script 404s locally (report it with the failing tests; the fix is the planner's call).
