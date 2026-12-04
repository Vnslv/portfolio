# Handoff: ticket 08 Desktop: taskbar, menu, tidy and shut down

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/08-desktop-taskbar.md`
**PRD IDs:** SITE-04, MOTION-03, PLAY-04, PLAY-02

## Read Only These

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Desktop view")
- `src/components/desktop/*` (from T07)
- `src/components/Taskbar.tsx`, `src/components/ThemeToggle.tsx`, `src/components/SoundToggle.tsx`, `src/components/Secrets.tsx`
- `docs/PRD.md`: only SITE-04, MOTION-03, PLAY-04, PLAY-02, and any ID they name

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/components/desktop/*`
- `src/components/Taskbar.tsx`, `Taskbar.module.css`
- `src/content/desktop.ts` (shut-down wording from SITE-04)
- `e2e/flows/desktop-taskbar.spec.ts` (new)
- Test-only files for the above

## Tests First (in order)

1. E2E: the taskbar shows the menu, View as page, one button per open window (current pressed), secrets count, sound, theme and clock.
2. E2E: the VonnOS menu opens every app, works with arrows, Enter and Escape, and returns focus.
3. E2E: Tidy windows minimizes all but the front window and unlocks secret 8; a scripted shake does the same.
4. E2E: Shut down shows the goodbye screen; Restart brings the desktop back.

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
