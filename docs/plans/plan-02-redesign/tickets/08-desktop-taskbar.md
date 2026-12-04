# Ticket 08: Desktop: taskbar, menu, tidy and shut down

**PRD IDs:** SITE-04, MOTION-03, PLAY-04, PLAY-02
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/desktop-taskbar.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Desktop view")
- `src/components/desktop/*` (from T07)
- `src/components/Taskbar.tsx`, `src/components/ThemeToggle.tsx`, `src/components/SoundToggle.tsx`, `src/components/Secrets.tsx`
- `docs/PRD.md`: only SITE-04, MOTION-03, PLAY-04, PLAY-02, and any ID they name

## Files Allowed

- `src/components/desktop/*`
- `src/components/Taskbar.tsx`, `Taskbar.module.css`
- `src/content/desktop.ts` (shut-down wording from SITE-04)
- `e2e/flows/desktop-taskbar.spec.ts` (new)
- Test-only files for the above

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- SITE-04 acceptance 4, 5 and 6.
- MOTION-03: the shake wobble at most 0.5 s; nothing depends on the gesture.
- PLAY-04: shutting down VonnOS shows the goodbye screen with Restart.
- PLAY-02 trigger 8 (tidied by shaking or with the menu).
- NFR-04 and NFR-08 still hold; NFR-09: no new dependency.

## Tests First

1. E2E: the taskbar shows the menu, View as page, one button per open window (current pressed), secrets count, sound, theme and clock.
2. E2E: the VonnOS menu opens every app, works with arrows, Enter and Escape, and returns focus.
3. E2E: Tidy windows minimizes all but the front window and unlocks secret 8; a scripted shake does the same.
4. E2E: Shut down shows the goodbye screen; Restart brings the desktop back.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, a needed file outside "Files Allowed", or a change that cannot meet NFR-01.
