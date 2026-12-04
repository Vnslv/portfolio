# Handoff: ticket 07 Desktop: icons and windows

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/07-desktop-windows.md`
**PRD IDs:** SITE-04, MOTION-01, MOTION-03

## Read Only These

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/adr/0002-desktop-layer.md`
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Desktop view", "Accessibility")
- `src/components/Window.tsx`, `Window.module.css`
- `src/app/page.tsx`, `src/app/page.module.css`
- `src/components/desktop/Desktop.tsx` (from T06)
- `src/lib/site.ts` (section ids)
- `docs/PRD.md`: only SITE-04, MOTION-01, MOTION-03, and any ID they name

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/components/desktop/*` (new files: window manager, icons, sticky note)
- `src/components/Window.tsx`, `Window.module.css` (title-bar buttons only in the desktop view)
- `src/components/Icon.tsx` (12 by 12 desktop icons)
- `src/app/page.module.css` (desktop layout under `data-desktop-ready`)
- `src/content/desktop.ts` (new: icon labels and sticky note wording from SITE-04)
- `e2e/flows/desktop-windows.spec.ts` (new)
- Test-only files for the above

## Tests First (in order)

1. Unit: window state (open, focus order, minimized, maximized, closed) as a pure reducer.
2. E2E at 1280 px: on load Intro.exe is open and readable before any animation ends, Awards opens next, all within 2 s.
3. E2E: icon double-click and Enter open a window; keyboard can focus, minimize, maximize, close; focus returns to the icon.
4. E2E: dragging a title bar moves the window; every window is reachable without dragging.
5. E2E: all five sections remain in the page source in order when closed; axe passes.
6. E2E at 390 px after "Try the desktop": windows open full width, one in front.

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
