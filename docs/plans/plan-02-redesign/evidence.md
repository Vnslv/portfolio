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
| 2026-12-04 | T03 red | `pnpm vitest run src/lib/terminal.test.ts` | Failed: `../content/terminal` did not exist (no tests ran) | PLAY-01 |
| 2026-12-04 | T03 green | `pnpm vitest run src/lib/terminal.test.ts` | 13 passed | PLAY-01, PLAY-02 |
| 2026-12-04 | T03 red | `pnpm build`, `PORT=3100 pnpm exec playwright test play-terminal` | 9 failed: no terminal in the intro | PLAY-01 |
| 2026-12-04 | T03 | `pnpm check`, `PORT=3100 pnpm exec playwright test` (before fix) | Unit: `Intro.test.tsx` failed (3 paragraphs, expected 2); E2E: 2 failed, 481 passed (`site-shell` intro reading order). Fixed by rendering terminal lines as `div`s; those tests unchanged | PLAY-01 |
| 2026-12-04 | T03 | `PORT=3100 pnpm exec playwright test` | 483 passed (2.4m), 0 failed; page sizes gzip css 7735, js 163377, html 13873 | PLAY-01, PLAY-02, NFR-04 |
| 2026-12-04 | T03 | `pnpm check` | Exit 0: format clean; lint 0 errors, 22 warnings; typecheck clean; 166 unit tests passed, coverage 92.69% statements (`terminal.ts` 100%); build compiled. NFR-09: no dependency added | PLAY-01, NFR-09 |
| 2026-12-04 | T04 red | `pnpm vitest run src/components/Awards.test.tsx` | 3 failed (no shelf), 23 passed; the "every fact without a click" test passed already (regression guard) | AWARD-04 |
| 2026-12-04 | T04 red | `pnpm build`, `PORT=3100 pnpm exec playwright test awards-shelf` | 6 failed: no shelf | AWARD-04, MOTION-02, PLAY-02 |
| 2026-12-04 | T04 green | `pnpm vitest run src/components/Awards.test.tsx`; `PORT=3100 pnpm exec playwright test awards-shelf` | 26 passed; 6 passed | AWARD-04, MOTION-02, PLAY-02 |
| 2026-12-04 | T04 | `PORT=3100 pnpm exec playwright test` | 489 passed (2.4m), 0 failed; page sizes gzip css 8012, js 164445, html 14451. Run before removing two `!` marks from the shelf spec (lint); the shelf flow re-run after: 6 passed | AWARD-04, NFR-04, NFR-08 |
| 2026-12-04 | T04 | `pnpm check` | Exit 0: format clean; lint 0 errors, 22 warnings; typecheck clean; 170 unit tests passed, coverage 92.69% statements; build compiled. NFR-09: no dependency added | AWARD-04, NFR-09 |
| 2026-12-04 | T05 red | `PORT=3100 pnpm exec playwright test play-eggs` (T04 build) | 7 failed: no sky pieces, photo egg or "vonn" | PLAY-04, MOTION-02, PLAY-02 |
| 2026-12-04 | T05 green | `pnpm build`, `PORT=3100 pnpm exec playwright test play-eggs` | 7 passed | PLAY-04, MOTION-02, PLAY-02 |
| 2026-12-04 | T05 | `pnpm check`, `PORT=3100 pnpm exec playwright test` (before test updates) | Unit: `Motion.test.tsx` failed (exact startup markup now followed by the sky); E2E: 4 failed, then 2 failed (animation lists and the one-sky drift test). Updated those tests to count the poppable sky as the sky (plan Round 6) | MOTION-02, MOTION-03 |
| 2026-12-04 | T05 | `PORT=3100 pnpm exec playwright test` | 496 passed (2.5m), 0 failed; page sizes gzip css 8499, js 165413 (+968 from T04), html 14821 | PLAY-04, MOTION-02, NFR-01, NFR-04, NFR-08 |
| 2026-12-04 | T05 | `pnpm check` | Exit 0: format clean; lint 0 errors, 22 warnings; typecheck clean; 171 unit tests passed, coverage 92.69% statements; build compiled. NFR-09: no dependency added | PLAY-04, NFR-09 |
| 2026-12-04 | T06 red | `pnpm vitest run src/lib/view.test.ts` | Failed: cannot find module `./view` | SITE-01 |
| 2026-12-04 | T06 red | `pnpm vitest run src/lib/view.test.ts src/lib/terminal.test.ts` (after the view module) | 3 failed: no `viewName`, help without `desktop`/`page`, no view action | SITE-01, PLAY-01 |
| 2026-12-04 | T06 red | `PORT=3100 pnpm exec playwright test site-views` (T05 build) | 6 failed (no `data-view`, switch, desktop layer or commands), 2 passed (without JavaScript every section already shows) | SITE-01, PLAY-01 |
| 2026-12-04 | T06 green | `pnpm vitest run` on both, `pnpm build`, `PORT=3100 pnpm exec playwright test site-views` | 21 unit passed; 8 E2E passed | SITE-01, PLAY-01 |
| 2026-12-04 | T06 | `PORT=3100 pnpm exec playwright test` (before test updates) | 84 failed: older tests counting the bar's buttons and items, help text, hidden-text and warning checks; at 900 px the bar overflowed by 1.5 px (owner moved the bar switch to 1000 px). Tests updated (plan Round 7); one durations test failed 1 run in 6 on a Tools hop and now triggers the hop itself (6 of 6 passed); one axe test timed out once under load and passed 3 of 3 alone | SITE-01, NFR-04 |
| 2026-12-04 | T06 | `PORT=3100 pnpm exec playwright test` | 506 passed (2.7m), 0 failed; page sizes gzip css 9074, js 166871 (+1458 from T05), html 15101 | SITE-01, PLAY-01, NFR-01, NFR-04, NFR-08 |
| 2026-12-04 | T06 | `pnpm check` | Exit 0: format clean; lint 0 errors, 25 warnings; typecheck clean; 179 unit tests passed, coverage 88.14% statements; build compiled. NFR-09: no dependency added | SITE-01, NFR-09 |
