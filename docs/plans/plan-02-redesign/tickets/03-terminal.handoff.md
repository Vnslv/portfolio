# Handoff: ticket 03 Terminal in the intro (page view)

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-02-redesign/tickets/03-terminal.md`
**PRD IDs:** PLAY-01, PLAY-02

## Read Only These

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

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/lib/terminal.ts` and `src/lib/terminal.test.ts` (new: a pure command handler that returns text and actions)
- `src/content/terminal.ts` (new: the approved PLAY-01 wording)
- `src/components/Terminal.tsx` and `.module.css` (new)
- `src/components/Intro.tsx`, `src/components/Intro.module.css`
- `e2e/flows/play-terminal.spec.ts` (new)
- Test-only files for the above

## Tests First (in order)

1. terminal.test: each command returns text built only from content files; unknown input gives the approved line with the typed text escaped.
2. terminal.test: `open idiya` returns an open-project action; `open nothing` returns the not-found line.
3. E2E: type `help`, `projects`, `open idiya` (project expanded), `sudo hire vonn` (CV link shown, secret 2 unlocked).
4. E2E: the input has a label, answers are announced politely, arrows recall history, nothing typed is stored or sent (no request, no storage key).
5. E2E: at 390 px the prompt is one line until something is typed.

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
