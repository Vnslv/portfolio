# Handoff: ticket 06 Two views and the switch

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/06-views.md`
**PRD IDs:** SITE-01, PLAY-01

## Read Only These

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

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/lib/view.ts` and `src/lib/view.test.ts` (new: the head script string and the saved choice)
- `src/app/layout.tsx` (one more constant head script)
- `src/components/ViewSwitch.tsx` and `.module.css` (new)
- `src/components/Intro.tsx`, `src/components/Taskbar.tsx`
- `src/components/desktop/Desktop.tsx` (new: the lazily loaded entry; in this ticket it only marks `data-desktop-ready` and renders nothing else)
- `src/app/page.tsx`
- `src/lib/terminal.ts`, `src/lib/terminal.test.ts`
- `e2e/flows/site-views.spec.ts` (new)
- Test-only files for the above

## Tests First (in order)

1. view.test: saved choice wins; otherwise below 900 px is page and 900 px or wider is desktop; a blocked store falls back to the width and logs one warning.
2. E2E at 390 px: page view, no desktop chunk requested; "Try the desktop" switches and is remembered after a reload.
3. E2E at 1280 px: `data-view=desktop`; "View as page" switches back and is remembered.
4. E2E: with JavaScript off, every section shows in order at both widths.
5. E2E: when the desktop chunk request is blocked, the page view stays usable and no section is hidden.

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
