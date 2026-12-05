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
