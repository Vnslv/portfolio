# Ticket 03: Privacy note in Links

**PRD IDs:** PRIV-01
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/links-privacy.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md` (tokens table and Rules)
- `docs/design/board-A-redesign.html` (the Links window)
- `src/components/Links.tsx`, `src/components/Links.module.css`, `src/components/Links.test.tsx`
- `src/content/profile.ts` (how content files are written)
- `e2e/flows/links-cv.spec.ts`
- `docs/PRD.md`: only PRIV-01, and any ID it names

## Files Allowed

- `src/content/privacy.ts` (new: the approved wording below, exactly)
- `src/components/Links.tsx`, `src/components/Links.module.css`, `src/components/Links.test.tsx`
- `e2e/flows/links-privacy.spec.ts` (new)

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- PRIV-01 acceptance 1, 3 and 4. Acceptance 2 (matches the live site) is a gate item.
- Ticket detail: a native `<details>` with the summary "Privacy" at the end of the Links window, after the link row, in both views, readable without JavaScript; the window's existing text styles; NFR-04 holds (axe, keyboard).
- Ticket detail: the wording is the owner-approved text in `src/content/privacy.ts`, copied exactly. The owner approved it on 2026-12-05.

## Privacy Wording (approved by the owner, 2026-12-05; paragraph 3 amended by the owner the same day to name the confetti flag)

Summary: **Privacy**

1. Visits are counted with Vercel Web Analytics: the page, the site you came from, and your browser, operating system, device type and country. It sets no cookies and keeps nothing that identifies you.
2. If something breaks, Sentry gets an error report: the error, the page, and your browser and operating system. Your IP address is not stored.
3. Your device keeps your theme, view, sound setting and the secrets you've found, plus whether the opening and confetti have played in this tab. None of it is sent anywhere.

Facts behind it: Vercel Web Analytics uses no cookies and stores anonymized, aggregated data ([Vercel](https://vercel.com/docs/analytics/privacy-policy)); with `sendDefaultPii` off Sentry's browser SDK sends no IP address ([Sentry](https://docs.sentry.io/platforms/javascript/data-management/data-collected__v10.x)), and the owner turns on "Prevent Storing of IP Addresses" (gate); the device keys are `theme`, `view`, `sound` and `secrets` in `localStorage`, and the `opening` and `confetti` flags in `sessionStorage` (`src/lib/*.ts`, `src/components/Motion.tsx`).

## Tests First

1. `Links.test.tsx`: the note renders after the link row with the approved paragraphs from `src/content/privacy.ts`.
2. `links-privacy.spec.ts` happy: at 390 px (page view) and 1280 px (desktop view, inside the Links window) the summary opens with the keyboard and shows the text; axe has no violations with it open, both themes.
3. `links-privacy.spec.ts` no JavaScript: the summary opens and the text shows.
4. `links-privacy.spec.ts`: every item the note says is kept on the device matches the keys the site writes after using theme, view, sound and a secret (`localStorage`), and the opening flag (`sessionStorage`); nothing else is written.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a fact in the wording that the site contradicts, or a needed file outside "Files Allowed".
