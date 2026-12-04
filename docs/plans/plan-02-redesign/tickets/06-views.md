# Ticket 06: Two views and the switch

**PRD IDs:** SITE-01, PLAY-01
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/site-views.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/adr/0002-desktop-layer.md`
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Views")
- `src/app/layout.tsx` (head scripts), `src/lib/theme.ts`
- `src/app/page.tsx`, `src/components/Intro.tsx`, `src/components/Taskbar.tsx`
- `src/lib/terminal.ts`
- `docs/PRD.md`: only SITE-01, PLAY-01, and any ID they name

## Files Allowed

- `src/lib/view.ts` and `src/lib/view.test.ts` (new: the head script string and the saved choice)
- `src/app/layout.tsx` (one more constant head script)
- `src/components/ViewSwitch.tsx` and `.module.css` (new)
- `src/components/Intro.tsx`, `src/components/Taskbar.tsx`
- `src/components/desktop/Desktop.tsx` (new: the lazily loaded entry; in this ticket it only marks `data-desktop-ready` and renders nothing else)
- `src/app/page.tsx`
- `src/lib/terminal.ts`, `src/lib/terminal.test.ts`
- `e2e/flows/site-views.spec.ts` (new)
- Test-only files for the above

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- SITE-01 acceptance 1-5.
- PLAY-01: the `desktop` and `page` commands.
- ADR 0002: first paint is always the page layout; the desktop layout applies only under `data-desktop-ready`; the desktop chunk loads only when `data-view` is desktop; if it fails, the page view stays.
- Ticket detail: resizing never switches views after load; links never change the saved view.
- NFR-04 and NFR-08 still hold; NFR-09: no new dependency.

## Tests First

1. view.test: saved choice wins; otherwise below 900 px is page and 900 px or wider is desktop; a blocked store falls back to the width and logs one warning.
2. E2E at 390 px: page view, no desktop chunk requested; "Try the desktop" switches and is remembered after a reload.
3. E2E at 1280 px: `data-view=desktop`; "View as page" switches back and is remembered.
4. E2E: with JavaScript off, every section shows in order at both widths.
5. E2E: when the desktop chunk request is blocked, the page view stays usable and no section is hidden.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, a needed file outside "Files Allowed", or a change that cannot meet NFR-01.
