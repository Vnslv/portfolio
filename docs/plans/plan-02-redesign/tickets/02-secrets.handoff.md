# Handoff: ticket 02 Secrets store, tracker and toast (page view)

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/02-secrets.md`
**PRD IDs:** PLAY-02

## Read Only These

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Secrets")
- `src/lib/theme.ts` (storage pattern)
- `src/app/page.tsx`, `src/components/Taskbar.tsx`
- `src/lib/sound.ts` (from T01)
- `docs/PRD.md`: only PLAY-02, and any ID they name

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/lib/secrets.ts` and `src/lib/secrets.test.ts` (new)
- `src/content/secrets.ts` (new: the eight names and wording from PLAY-02, per CONT-01)
- `src/content/types.ts`
- `src/components/Secrets.tsx` and `.module.css` (new: tracker button, list, reset, toast)
- `src/app/page.tsx`
- `e2e/flows/play-secrets.spec.ts` (new)
- Test-only files for the above

## Tests First (in order)

1. secrets.test: `unlock` is idempotent, counts to 8, survives a reload, and `reset()` clears it.
2. secrets.test: a blocked store counts for this page load only and logs one warning.
3. E2E: unlocking (through a test hook) shows the toast once, announced once; the tracker shows n/8; the list names found secrets and hides the rest.
4. E2E: all eight found shows the final message with the CV download (LINK-02 URL).
5. E2E: no content is reachable only through a secret (every section and link is present with none found).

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
