# Handoff: ticket 05 Easter eggs on the page

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/05-easter-eggs.md`
**PRD IDs:** PLAY-04, MOTION-02, PLAY-02

## Read Only These

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Page view")
- `src/components/Motion.tsx`, `Motion.module.css` (the sky)
- `src/app/tokens.css` (sky background)
- `src/components/Intro.tsx` (photo)
- `src/lib/secrets.ts`, `src/lib/sound.ts`
- `docs/PRD.md`: only PLAY-04, MOTION-02, PLAY-02, and any ID they name

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/components/Motion.tsx`, `Motion.module.css`
- `src/components/Intro.tsx`, `Intro.module.css`
- `src/components/Eggs.tsx` (new, if a separate client component keeps Motion small)
- `src/app/tokens.css` (only if the sky must move from a background to poppable elements)
- `e2e/flows/play-eggs.spec.ts` (new)
- Test-only files for the above

## Tests First (in order)

1. E2E: popping 3 sky pieces unlocks secret 3; they come back.
2. E2E: 3 clicks on the photo toggles the 8-bit look and unlocks secret 4; the photo keeps its alt text.
3. E2E: typing "vonn" on the page plays confetti and unlocks secret 5; typing it in the terminal does not.
4. E2E: with reduced motion the sky is still and no confetti plays, but each egg still unlocks its secret.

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
