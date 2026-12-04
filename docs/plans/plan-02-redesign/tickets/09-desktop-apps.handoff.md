# Handoff: ticket 09 Desktop: Work folders, project windows, Terminal, CV.txt, Recycle Bin

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/09-desktop-apps.md`
**PRD IDs:** WORK-03, WORK-04, SITE-04, PLAY-01, PLAY-02, PLAY-04

## Read Only These

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Desktop view", "Terminal")
- `src/components/Work.tsx`, `src/components/ProjectCard.tsx`, `src/lib/projects.ts`
- `src/components/Terminal.tsx`, `src/lib/terminal.ts`
- `src/components/desktop/*`
- `src/content/profile.ts`, `src/content/awards.ts`
- `docs/PRD.md`: only WORK-03, WORK-04, SITE-04, PLAY-01, PLAY-02, PLAY-04, and any ID they name

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/components/desktop/*`
- `src/components/Work.tsx`, `Work.module.css`, `ProjectCard.tsx` (desktop folder rendering only; the page view stays as it is)
- `src/components/Terminal.tsx`
- `src/content/desktop.ts` (Recycle Bin wording from PLAY-04)
- `e2e/flows/desktop-apps.spec.ts` (new)
- `e2e/flows/work-projects.spec.ts` (only to run it in both views)
- Test-only files for the above

## Tests First (in order)

1. E2E: double-click a Work folder opens that project window with WORK-03 details; the award star links to its award (AWARD-02).
2. E2E: opening `/#idiya` and `/#work` on the desktop opens those windows; an unknown link shows the desktop normally; the saved view is unchanged.
3. E2E: Terminal app `open heronpay` opens its window.
4. E2E: CV.txt shows the summary and the CV link; Recycle Bin shows the four files and the message, and unlocks secret 7.
5. E2E: the existing work-projects flow passes in the page view unchanged.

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
