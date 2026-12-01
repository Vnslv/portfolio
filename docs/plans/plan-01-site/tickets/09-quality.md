# Ticket 09: Accessibility and speed (parity dropped by the owner, 2026-12-01)

**PRD IDs:** NFR-01, NFR-04
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** `e2e/flows/quality-gate.spec.ts`

## Read List

- `AGENTS.md`
- `docs/standards/definition-of-done.md`
- `docs/standards/design-brief.md`
- `docs/design/board-b.html`
- `docs/design/tools-board.html`
- `docs/design/first-look.md`
- `lighthouserc.json`
- `playwright.config.ts`
- `docs/PRD.md`: only NFR-01, NFR-04

## Files Allowed

- `e2e/flows/quality-gate.spec.ts`; `e2e/support/parity.ts` was used for the measurements, then removed when the owner dropped parity
- `src/app/tokens.css` and `.module.css` files under `src/components/` (only for failures these tests show)

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/system-design.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- NFR-01 acceptance, NFR-04 acceptance 1. NFR-04 acceptance 2 is a manual pass by the reviewer.
- ~~Parity with `board-b.html` at 390, 768, and 1280 px in both themes: section and window positions and sizes within 8 px, using the same placeholder content.~~
- ~~If parity cannot hold because content differs, stop and report. Never loosen the 8 px.~~
- ~~Parity scope (owner, 2026-12-01): the 8 px check covers the parts the build and the mock share: the Welcome, Awards, Projects and Links windows and the taskbar against `board-b.html`, and the Tools board against `docs/design/tools-board.html`. Owner-approved differences from `board-b.html` are exceptions, not failures: the Contents sidebar removed on big screens, its links in the bottom bar (2026-11-25); the About window removed and its text in Welcome (2026-11-26, SITE-03 Removed); the Tools section added between Projects and Links (2026-11-26, TOOL-01); the sky and night backgrounds with matching window headers (2026-11-26); the "Download Resume" label (LINK-02). Any other difference: stop and report.~~
- Parity dropped (owner, 2026-12-01): measured by the builder, the taskbar, window left edges, widths and gaps matched `board-b.html` within 8 px, but every window height did not, because the build has the owner's real content where the mock has placeholders; the Tools board follows the page window width (984 px at 1280) where its standalone mock is 1008 px. The owner chose to drop the parity check. The parity scope line above it (same date) is superseded.

## Tests First

1. Axe reports no violations in both themes at 390 and 1280 px, with a project open and closed.
2. Tab order reaches every control.
3. No sideways scroll at 320, 390, 768, and 1280 px.
4. ~~Structure parity within 8 px.~~ Dropped (owner, 2026-12-01).

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and Lighthouse CI pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact, or a needed file outside "Files Allowed".
