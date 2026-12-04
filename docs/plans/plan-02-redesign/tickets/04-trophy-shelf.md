# Ticket 04: Trophy shelf

**PRD IDs:** AWARD-04, MOTION-02, PLAY-02, PLAY-03 (the trophy fanfare; added in plan Round 12, owner)
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/awards-shelf.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `src/components/Awards.tsx`, `Awards.module.css`, `Awards.test.tsx`
- `src/components/Motion.tsx` (existing confetti)
- `src/content/awards.ts`, `src/lib/awards.ts`
- `src/lib/secrets.ts`, `src/lib/sound.ts`
- `docs/PRD.md`: only AWARD-04, MOTION-02, PLAY-02, PLAY-03, and any ID they name

## Files Allowed

- `src/components/Awards.tsx`, `Awards.module.css`, `Awards.test.tsx`
- `src/components/TrophyShelf.tsx` and `.module.css` (new)
- `src/components/Motion.tsx` (only to share the confetti burst)
- `src/components/Icon.tsx` (the 12 by 12 cup and medal)
- `e2e/flows/awards-shelf.spec.ts` (new)
- Test-only files for the above

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- AWARD-04 acceptance 1-3; AWARD-01 to AWARD-03 still hold unchanged.
- MOTION-02 acceptance 1 for trophy confetti.
- PLAY-02 trigger 6 (every trophy clicked).
- PLAY-03: with sound on, a trophy press plays the fanfare, once on the press that finds the secret; with sound off, nothing (plan Round 12).
- Ticket detail: cup for "Champion", medal otherwise; with no award the shelf is hidden with the section (AWARD-01).
- NFR-04 and NFR-08 still hold; NFR-09: no new dependency.

## Tests First

1. Awards.test: one trophy per award, cup or medal by placement, each with a text label; every award fact still renders without clicking.
2. E2E: clicking or pressing Enter on a trophy highlights its award and starts confetti; clicking all three unlocks secret 6.
3. E2E: with reduced motion, no hop and no confetti; the highlight still shows.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, a needed file outside "Files Allowed", or a change that cannot meet NFR-01.
