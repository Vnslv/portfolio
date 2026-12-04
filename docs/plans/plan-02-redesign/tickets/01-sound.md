# Ticket 01: Sound engine and toggle

**PRD IDs:** PLAY-03, NFR-09
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/play-sound.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Sound")
- `src/lib/theme.ts` and `src/lib/theme.test.ts` (how a device-stored choice is read and written)
- `src/components/Taskbar.tsx`, `src/components/ThemeToggle.tsx`
- `docs/PRD.md`: only PLAY-03, NFR-09, and any ID they name

## Files Allowed

- `src/lib/sound.ts` and `src/lib/sound.test.ts` (new)
- `src/components/SoundToggle.tsx` and `.module.css` (new)
- `src/components/Taskbar.tsx`, `src/components/Taskbar.module.css`
- `e2e/flows/play-sound.spec.ts` (new)
- Test-only files for the above

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- PLAY-03 acceptance 1-4.
- NFR-09 acceptance 1.
- Ticket detail: a small typed API (`play(name)`, `enabled()`, `setEnabled()`) that later tickets call; Web Audio square-wave blips only; when the browser blocks audio or storage, stay silent and log one warning (system-design rule), as `theme.ts` does.
- NFR-04 and NFR-08 still hold; NFR-09: no new dependency.

## Tests First

1. sound.test: off by default; `setEnabled(true)` is remembered across reloads; nothing plays while off.
2. sound.test: a blocked store or a missing AudioContext leaves the site working and silent.
3. E2E: the toggle is in the taskbar, works with a keyboard, names the state it switches to, and survives a reload.
4. E2E: no audio element or audio file is requested.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, a needed file outside "Files Allowed", or a change that cannot meet NFR-01.
