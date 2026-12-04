# Handoff: ticket 10 Quality gate for both views

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/10-quality.md`
**PRD IDs:** NFR-01, NFR-09

## Read Only These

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

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `lighthouserc.json` (and a second config for desktop settings if one file cannot hold both)
- `e2e/flows/quality-gate.spec.ts`
- `package.json` (scripts only, no dependencies)
- `scripts/check-deps.mjs` (new, if a script is the simplest NFR-09 check)
- Test-only files for the above

## Tests First (in order)

1. Lighthouse runs for both form factors and fails the build below either budget.
2. quality-gate: axe has no violations in the page view at 390 px and the desktop view at 1280 px, both themes.
3. quality-gate: with reduced motion nothing animates in either view; with JavaScript off all content shows.
4. NFR-09 check fails if `dependencies` gains anything beyond next, react and react-dom.

## Done When

- The ticket's Acceptance Criteria, by reference.
- `pnpm check` passes; paste the result lines.
- Your row is appended to `docs/plans/plan-02-redesign/evidence.md`.

## Do Not Touch

- `docs/PRD.md`, ADRs, rules, standards, other tickets. `package.json` dependencies (NFR-09).

## Stop And Report If

- Anything here conflicts with the PRD, a fact is missing, or the change needs a file not listed above.

## Progress (updated at each checkpoint)

- Done: nothing yet
- Next: reply with the file list and test list

Reply with your file list and test list, then wait for "go".
