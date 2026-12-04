# Ticket 03: Terminal in the intro (page view)

**PRD IDs:** PLAY-01, PLAY-02
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/play-terminal.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (the "Desktop view and playground" section, the tokens table and Rules)
- `docs/design/board-A-redesign.html` (the approved look; the build follows it 1:1)
- `docs/design/2026-12-04-interactive-redesign-design.md` ("Terminal")
- `src/components/Intro.tsx`, `src/components/Intro.module.css`
- `src/content/*.ts` (all answers come from these)
- `src/lib/secrets.ts`, `src/lib/sound.ts`
- `src/lib/projects.ts` (finding a project by id)
- `docs/PRD.md`: only PLAY-01, PLAY-02, and any ID they name

## Files Allowed

- `src/lib/terminal.ts` and `src/lib/terminal.test.ts` (new: a pure command handler that returns text and actions)
- `src/content/terminal.ts` (new: the approved PLAY-01 wording)
- `src/components/Terminal.tsx` and `.module.css` (new)
- `src/components/Intro.tsx`, `src/components/Intro.module.css`
- `e2e/flows/play-terminal.spec.ts` (new)
- Test-only files for the above

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- PLAY-01 acceptance 1-5, except the `desktop` and `page` commands, which T06 adds.
- PLAY-02 triggers 1 (ran a command) and 2 (`sudo hire vonn`).
- Ticket detail: on phones a one-line prompt that grows once the visitor types (design brief, Terminal); `open <name>` in the page view scrolls to the section or expands the project as WORK-04 describes; `sudo hire vonn` plays confetti through the existing confetti code in `Motion.tsx` only if it is exported without changing its behavior, otherwise report.
- NFR-04 and NFR-08 still hold; NFR-09: no new dependency.

## Tests First

1. terminal.test: each command returns text built only from content files; unknown input gives the approved line with the typed text escaped.
2. terminal.test: `open idiya` returns an open-project action; `open nothing` returns the not-found line.
3. E2E: type `help`, `projects`, `open idiya` (project expanded), `sudo hire vonn` (CV link shown, secret 2 unlocked).
4. E2E: the input has a label, answers are announced politely, arrows recall history, nothing typed is stored or sent (no request, no storage key).
5. E2E: at 390 px the prompt is one line until something is typed.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, a needed file outside "Files Allowed", or a change that cannot meet NFR-01.
