# Ticket 09: Desktop: Work folders, project windows, Terminal, CV.txt, Recycle Bin

**PRD IDs:** WORK-03, WORK-04, SITE-04, PLAY-01, PLAY-02, PLAY-04
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/desktop-apps.spec.ts`

## Read List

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

## Files Allowed

- `src/components/desktop/*`
- `src/components/Work.tsx`, `Work.module.css`, `ProjectCard.tsx` (desktop folder rendering only; the page view stays as it is)
- `src/components/Terminal.tsx`
- `src/content/desktop.ts` (Recycle Bin wording from PLAY-04)
- `e2e/flows/desktop-apps.spec.ts` (new)
- `e2e/flows/work-projects.spec.ts` (only to run it in both views)
- Test-only files for the above

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- WORK-03 acceptance 1-3: in the desktop view a project opens in its own window from its folder.
- WORK-04 acceptance 1-4, including section links opening their window.
- SITE-04 acceptance 1 (Terminal, CV.txt and Recycle Bin icons) and 8 (CV.txt).
- PLAY-01: the Terminal app; `open <name>` opens windows.
- PLAY-04: the Recycle Bin files and message; PLAY-02 trigger 7.
- NFR-04 and NFR-08 still hold; NFR-09: no new dependency.

## Tests First

1. E2E: double-click a Work folder opens that project window with WORK-03 details; the award star links to its award (AWARD-02).
2. E2E: opening `/#idiya` and `/#work` on the desktop opens those windows; an unknown link shows the desktop normally; the saved view is unchanged.
3. E2E: Terminal app `open heronpay` opens its window.
4. E2E: CV.txt shows the summary and the CV link; Recycle Bin shows the four files and the message, and unlocks secret 7.
5. E2E: the existing work-projects flow passes in the page view unchanged.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, a needed file outside "Files Allowed", or a change that cannot meet NFR-01.
