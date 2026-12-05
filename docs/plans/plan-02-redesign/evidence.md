# Plan 02 Evidence

Observed results only, never expected. A skipped check says "skipped" and why.

| Date | Task | Command | Observed result | PRD IDs |
| --- | --- | --- | --- | --- |
| 2026-12-04 | T01 red | `pnpm vitest run src/lib/sound.test.ts` | Failed: `./sound` did not exist (no tests ran) | PLAY-03 |
| 2026-12-04 | T01 green | `pnpm vitest run src/lib/sound.test.ts` | 10 passed | PLAY-03 |
| 2026-12-04 | T01 red | `pnpm build`, `PORT=3100 pnpm exec playwright test play-sound` | 5 failed: no Sound button | PLAY-03 |
| 2026-12-04 | T01 | `PORT=3100 pnpm exec playwright test` (first full run) | 41 failed, 421 passed: bar overflowed at 320 px; site-shell, taskbar-focus and motion tests encoded the old bar (one button, Menu at 640 to 899 px, theme-only warnings); note counter patched `AudioContext` instead of `BaseAudioContext`. Owner chose to drop the Menu from 640 px (plan Round 2) | PLAY-03 |
| 2026-12-04 | T01 | `PORT=3100 pnpm exec playwright test` | 462 passed (2.3m), 0 failed | PLAY-03, NFR-04 |
| 2026-12-04 | T01 | `pnpm check` | Exit 0: format clean; lint 0 errors, 21 warnings (older files); typecheck clean; 144 unit tests passed, coverage 93.91% statements (`sound.ts` 89.55%); build compiled. NFR-09: no dependency added | PLAY-03, NFR-09 |
| 2026-12-04 | T02 red | `pnpm vitest run src/lib/secrets.test.ts` | Failed: `./secrets` did not exist (no tests ran) | PLAY-02 |
| 2026-12-04 | T02 green | `pnpm vitest run src/lib/secrets.test.ts` | 9 passed | PLAY-02 |
| 2026-12-04 | T02 red | `pnpm build`, `PORT=3100 pnpm exec playwright test play-secrets` | 12 failed: no Secrets tracker | PLAY-02 |
| 2026-12-04 | T02 | `PORT=3100 pnpm exec playwright test` (before fixes) | 4 failed, 470 passed: motion warning filter; page CSS 7352 gzip bytes over the 6994 cap (two tests); role-filter focus race in quality-gate. Owner set the cap to 10 KB (plan Round 3) | PLAY-02, NFR-01 |
| 2026-12-04 | T02 | `PORT=3100 pnpm exec playwright test` | 474 passed (2.3m), 0 failed; page sizes gzip css 7352, js 159628, html 13630 | PLAY-02, NFR-04, NFR-08 |
| 2026-12-04 | T02 | `pnpm check` | Exit 0: format clean; lint 0 errors, 22 warnings (conditional-in-test); typecheck clean; 153 unit tests passed, coverage 90.8% statements; build compiled. NFR-09: no dependency added | PLAY-02, NFR-09 |
