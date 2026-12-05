# Handoff: ticket 03 Privacy note in Links

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-03-launch/tickets/03-privacy.md`
**PRD IDs:** PRIV-01

## Read Only These

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (tokens table and Rules)
- `docs/design/board-A-redesign.html` (the Links window)
- `src/components/Links.tsx`, `src/components/Links.module.css`, `src/components/Links.test.tsx`
- `src/content/profile.ts` (how content files are written)
- `e2e/flows/links-cv.spec.ts`
- `docs/PRD.md`: only PRIV-01, and any ID it names

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Files You May Change

- `src/content/privacy.ts` (new: the approved wording below, exactly)
- `src/components/Links.tsx`, `src/components/Links.module.css`, `src/components/Links.test.tsx`
- `e2e/flows/links-privacy.spec.ts` (new)

## Tests First (in order)

1. `Links.test.tsx`: the note renders after the link row with the approved paragraphs from `src/content/privacy.ts`.
2. `links-privacy.spec.ts` happy: at 390 px (page view) and 1280 px (desktop view, inside the Links window) the summary opens with the keyboard and shows the text; axe has no violations with it open, both themes.
3. `links-privacy.spec.ts` no JavaScript: the summary opens and the text shows.
4. `links-privacy.spec.ts`: every item the note says is kept on the device matches the keys the site writes after using theme, view, sound and a secret (`localStorage`), and the opening flag (`sessionStorage`); nothing else is written.

## Done When

- The ticket's Acceptance Criteria, by reference.
- `pnpm check` passes; paste the result lines.
- Your row is appended to `docs/plans/plan-03-launch/evidence.md`.

## Do Not Touch

- `docs/PRD.md`, ADRs, rules, standards, other tickets. The wording: copy it exactly; changes go to the owner.

## Stop And Report If

- Anything here conflicts with the PRD, a fact is missing, or the change needs a file not listed above.

## Progress (updated at each checkpoint)

- Done: nothing yet
- Next: reply with the file list and test list

Reply with your file list and test list, then wait for "go".
