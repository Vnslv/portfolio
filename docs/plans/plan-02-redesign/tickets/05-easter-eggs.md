# Ticket 05: Easter eggs on the page

**PRD IDs:** PLAY-04, MOTION-02, PLAY-02
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/play-eggs.spec.ts`

## Read List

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

## Files Allowed

- `src/components/Motion.tsx`, `Motion.module.css`
- `src/components/Intro.tsx`, `Intro.module.css`
- `src/components/Eggs.tsx` (new, if a separate client component keeps Motion small)
- `src/app/tokens.css` (only if the sky must move from a background to poppable elements)
- `e2e/flows/play-eggs.spec.ts` (new)
- Test-only files for the above

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- MOTION-02 acceptance 1: clouds by day, stars by night can be popped; the sky keeps drifting.
- PLAY-04 acceptance 1-2 for: popping the sky, the photo clicked 3 times (8-bit look with pixel sunglasses), typing "vonn" outside a text field.
- PLAY-02 triggers 3, 4 and 5.
- Ticket detail: poppable sky pieces are decorative for assistive technology and never sit over text or controls; NFR-01 holds (report any change in page script size).
- NFR-04 and NFR-08 still hold; NFR-09: no new dependency.

## Tests First

1. E2E: popping 3 sky pieces unlocks secret 3; they come back.
2. E2E: 3 clicks on the photo toggles the 8-bit look and unlocks secret 4; the photo keeps its alt text.
3. E2E: typing "vonn" on the page plays confetti and unlocks secret 5; typing it in the terminal does not.
4. E2E: with reduced motion the sky is still and no confetti plays, but each egg still unlocks its secret.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, a needed file outside "Files Allowed", or a change that cannot meet NFR-01.
