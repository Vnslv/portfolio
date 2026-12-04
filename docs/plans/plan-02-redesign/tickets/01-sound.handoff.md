# Handoff: ticket 01 Sound engine and toggle

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/01-sound.md`
**PRD IDs:** PLAY-03, NFR-09

## Read Only These

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Sound")
- `src/lib/theme.ts` and `src/lib/theme.test.ts` (how a device-stored choice is read and written)
- `src/components/Taskbar.tsx`, `src/components/ThemeToggle.tsx`
- `docs/PRD.md`: only PLAY-03, NFR-09, and any ID they name

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/lib/sound.ts` and `src/lib/sound.test.ts` (new)
- `src/components/SoundToggle.tsx` and `.module.css` (new)
- `src/components/Taskbar.tsx`, `src/components/Taskbar.module.css`
- `e2e/flows/play-sound.spec.ts` (new)
- Test-only files for the above

## Tests First (in order)

1. sound.test: off by default; `setEnabled(true)` is remembered across reloads; nothing plays while off.
2. sound.test: a blocked store or a missing AudioContext leaves the site working and silent.
3. E2E: the toggle is in the taskbar, works with a keyboard, names the state it switches to, and survives a reload.
4. E2E: no audio element or audio file is requested.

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
