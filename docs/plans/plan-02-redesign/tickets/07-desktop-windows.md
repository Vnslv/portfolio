# Ticket 07: Desktop: icons and windows

**PRD IDs:** SITE-04, MOTION-01, MOTION-03
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/desktop-windows.spec.ts`

## Read List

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

## Files Allowed

- `src/components/desktop/*` (new files: window manager, icons, sticky note)
- `src/components/Window.tsx`, `Window.module.css` (title-bar buttons only in the desktop view)
- `src/components/Icon.tsx` (12 by 12 desktop icons)
- `src/app/page.module.css` (desktop layout under `data-desktop-ready`)
- `src/content/desktop.ts` (new: icon labels and sticky note wording from SITE-04)
- `e2e/flows/desktop-windows.spec.ts` (new)
- Test-only files for the above

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- SITE-04 acceptance 1 (icons for the five sections; Terminal, CV.txt and Recycle Bin icons appear in T09), 2, 3, 7, 9 and 10, and the sticky note wording.
- MOTION-01 acceptance 1-3 in the desktop view: Intro.exe readable at once, Awards opens after it, within 2 s.
- MOTION-03: window open, close, minimize, each at most 0.5 s.
- Ticket detail: a closed window keeps its section in the DOM with `hidden`; focus moves into an opened window and back to its opener on close; Escape closes; dragging always has the maximize alternative (Tidy windows comes in T08).
- NFR-04 and NFR-08 still hold; NFR-09: no new dependency.

## Tests First

1. Unit: window state (open, focus order, minimized, maximized, closed) as a pure reducer.
2. E2E at 1280 px: on load Intro.exe is open and readable before any animation ends, Awards opens next, all within 2 s.
3. E2E: icon double-click and Enter open a window; keyboard can focus, minimize, maximize, close; focus returns to the icon.
4. E2E: dragging a title bar moves the window; every window is reachable without dragging.
5. E2E: all five sections remain in the page source in order when closed; axe passes.
6. E2E at 390 px after "Try the desktop": windows open full width, one in front.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, a needed file outside "Files Allowed", or a change that cannot meet NFR-01.
