# Ticket 10: Quality gate for both views

**PRD IDs:** NFR-01, NFR-09
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/quality-gate.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `lighthouserc.json`
- `e2e/flows/quality-gate.spec.ts`
- `package.json`
- `.github/workflows/ci.yml` (only to see how Lighthouse runs)
- `docs/PRD.md`: NFR-01, NFR-04, NFR-08, NFR-09
- `docs/PRD.md`: only NFR-01, NFR-09, and any ID they name

## Files Allowed

- `lighthouserc.json` (and a second config for desktop settings if one file cannot hold both)
- `e2e/flows/quality-gate.spec.ts`
- `package.json` (scripts only, no dependencies)
- `scripts/check-deps.mjs` (new, if a script is the simplest NFR-09 check)
- Test-only files for the above

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- NFR-01 acceptance 1-2: Lighthouse CI enforces LCP at most 2.5 s and score at least 90 for phones (page view) and desktop settings (desktop view); phones never download the desktop chunk.
- NFR-09 acceptance 1, checked in CI.
- Ticket detail: NFR-04 (axe, keyboard pass) and NFR-08 (reduced motion, no-JavaScript reading) re-checked in both views; record results.
- NFR-04 and NFR-08 still hold; NFR-09: no new dependency.

## Tests First

1. Lighthouse runs for both form factors and fails the build below either budget.
2. quality-gate: axe has no violations in the page view at 390 px and the desktop view at 1280 px, both themes.
3. quality-gate: with reduced motion nothing animates in either view; with JavaScript off all content shows.
4. NFR-09 check fails if `dependencies` gains anything beyond next, react and react-dom.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, a needed file outside "Files Allowed", or a change that cannot meet NFR-01.
