# Handoff: ticket 04 Trophy shelf

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/04-trophy-shelf.md`
**PRD IDs:** AWARD-04, MOTION-02, PLAY-02

## Read Only These

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `src/components/Awards.tsx`, `Awards.module.css`, `Awards.test.tsx`
- `src/components/Motion.tsx` (existing confetti)
- `src/content/awards.ts`, `src/lib/awards.ts`
- `src/lib/secrets.ts`, `src/lib/sound.ts`
- `docs/PRD.md`: only AWARD-04, MOTION-02, PLAY-02, and any ID they name

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/components/Awards.tsx`, `Awards.module.css`, `Awards.test.tsx`
- `src/components/TrophyShelf.tsx` and `.module.css` (new)
- `src/components/Motion.tsx` (only to share the confetti burst)
- `src/components/Icon.tsx` (the 12 by 12 cup and medal)
- `e2e/flows/awards-shelf.spec.ts` (new)
- Test-only files for the above

## Tests First (in order)

1. Awards.test: one trophy per award, cup or medal by placement, each with a text label; every award fact still renders without clicking.
2. E2E: clicking or pressing Enter on a trophy highlights its award and starts confetti; clicking all three unlocks secret 6.
3. E2E: with reduced motion, no hop and no confetti; the highlight still shows.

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
