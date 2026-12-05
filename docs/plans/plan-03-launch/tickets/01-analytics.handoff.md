# Handoff: ticket 01 Vercel Web Analytics script tag

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-03-launch/tickets/01-analytics.md`
**PRD IDs:** NFR-06, NFR-09

## Read Only These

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

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/app/layout.tsx`
- `src/lib/analytics.ts` (new) and `src/lib/analytics.test.ts` (new)
- `e2e/flows/launch-scripts.spec.ts` (new)
- Test-only changes to existing E2E flows, only if the new tag breaks one; record each in the plan round

## Tests First (in order)

1. `analytics.test.ts`: the tag points at `/_vercel/insights/script.js`, is deferred, and carries no visitor data.
2. `launch-scripts.spec.ts` happy: the page requests the analytics script once, in the page view at 390 px and the desktop view at 1280 px.
3. `launch-scripts.spec.ts` error: with `/_vercel/insights/*` aborted, all five sections show, the terminal answers `help`, the view switch works, and no error reaches `pageerror`.
4. `launch-scripts.spec.ts`: after load the page has no cookies (`context.cookies()` is empty).

## Done When

- The ticket's Acceptance Criteria, by reference.
- `pnpm check` passes; paste the result lines.
- Your row is appended to `docs/plans/plan-03-launch/evidence.md`.

## Do Not Touch

- `docs/PRD.md`, ADRs, rules, standards, other tickets. `package.json` dependencies (NFR-09).

## Stop And Report If

- Anything here conflicts with the PRD, a fact is missing, or the change needs a file not listed above.

## Progress (updated at each checkpoint)

- Done: nothing yet
- Next: reply with the file list and test list

Reply with your file list and test list, then wait for "go".
