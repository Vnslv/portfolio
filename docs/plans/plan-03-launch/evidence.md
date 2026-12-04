# Plan 03 Evidence

Observed results only, never expected. A skipped check says "skipped" and why.

| Date | Task | Command | Observed result | PRD IDs |
| --- | --- | --- | --- | --- |
| 2026-12-05 | Plan | `node scripts/check-prd-ids.mjs`; `node scripts/check-docs.mjs .` | check-prd-ids: ok (exit 0); check-docs: ok (exit 0) | PRIV-01, NFR-02, NFR-03, NFR-05, NFR-06, NFR-07 |
| 2026-12-05 | T01 | `pnpm exec vitest run src/lib/analytics.test.ts`; `PORT=3100 pnpm exec playwright test launch-scripts` (before the tag) | Red: module not found; E2E 2 failed (the page asked for the analytics script 0 times), 2 passed (blocked and no-cookie checks of behaviour already there) | NFR-06 |
| 2026-12-05 | T01 | `launch-scripts --repeat-each=3` (tag always on); `pnpm check`; `PORT=3100 pnpm exec playwright test` | 12 passed; check exit 0; full E2E 5 failed, 544 passed: the local 404 of `/_vercel/insights/script.js` broke `motion.spec.ts:496` (3 cases) and `site-shell.spec.ts:417` ("on /"); the fifth failure's name was not read, and the log was overwritten by the next run. Stopped for the owner (Round 2) | NFR-06 |
| 2026-12-05 | T01 | After Round 2: `vitest run src/lib/analytics.test.ts` (red, then green); `launch-scripts motion site-shell`; `VERCEL=1 pnpm build` and a plain build, grepping `.next/server/app/index.html` | Red: `analyticsScript is not a function`, 2 failed; green: 2 passed; 121 passed; the Vercel build's HTML has `<script src="/_vercel/insights/script.js" defer="">`, the plain build's has no `_vercel` | NFR-06 |
| 2026-12-05 | T01 | `pnpm check`; `PORT=3100 pnpm exec playwright test`; `node scripts/check-deps.mjs`; `node scripts/check-client-secrets.mjs`; `pnpm lighthouse` | Check exit 0 (196 unit tests, lint 0 errors); 548 passed; sizes gzip css 10043, js 167983, html 15154 (unchanged from T10); check-deps ok; check-client-secrets ok; Lighthouse exit 0 (desktop 1.0, CLS 0.000, LCP 747 to 767 ms) on its own; run straight after the E2E suite it failed twice before any page loaded (`CHROME_INTERSTITIAL_ERROR`, the local server not ready) | NFR-06, NFR-09, NFR-01 |
