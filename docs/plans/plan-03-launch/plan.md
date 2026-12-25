# Plan 03: Launch

## Scope

**PRD IDs:** PRIV-01, NFR-02, NFR-03, NFR-05, NFR-06, NFR-07

**Outcome:** the site is live on Vercel's free plan at a free vercel.app address, counting visits with Vercel Web Analytics, reporting errors to Sentry, with a privacy note in Links, after a 50-visitor load test on a preview passed. Production deploys from `main` (owner, Round 7); the gate passing is the launch.

## Decisions

### Round 1 (2026-12-05)

- Scope: the six approved IDs not yet in a plan, in one plan (owner).
- Base: plan 03 branches stack on `feat/quality-gate`, the end of plan 02's PR stack, because PRD 0.7.1 is only there until that stack merges (owner).
- Analytics and Sentry load by script tags, with no npm package: Vercel's analytics script and Sentry's Loader Script, so NFR-09 and `scripts/check-deps.mjs` stay as they are and the PRD does not change (owner). Recorded in ADR 0003, accepted by the owner on 2026-12-05.
- The privacy note sits at the end of the Links section, in both views, and reads without JavaScript; SITE-01 keeps five sections and one page (owner).
- The planner drafts the privacy wording (ticket 03); the owner approved it as drafted on 2026-12-05, including the opening-flag clause beyond PRIV-01's list (owner).
- Hosting: Vercel's GitHub connection; PRs and `main` get preview deploys (owner).
- Production follows a separate `production` branch, set as the production branch in Vercel. The owner updates it from `main` once the gate passes, which is the launch (owner). Reason: a manual workflow can only start once its file is on `main`, and production must not go live before the load test.
- Address: a free vercel.app address; a paid domain needs the owner's approval first (NFR-03) (owner).
- Load test: k6 (`docs/standards/stack.md`), run by a manual GitHub workflow with the preview address, passing Vercel's preview login with a Protection Bypass for Automation secret saved in GitHub (owner).
- Sentry's test error (NFR-05) is sent by hand from the browser console on a preview; nothing on the site can trigger it (owner).
- Planner calls, confirmed with the owner's yes to the summary on 2026-12-05:
  - Sentry captures errors only: no tracing, no session replay, no personal data (`sendDefaultPii` off).
  - Analytics counts page views only; custom events are out of scope (PRD, Out Of Scope).
  - Sentry's script address is the public `NEXT_PUBLIC_SENTRY_LOADER_URL`, listed in `.env.example`; without it the site runs without Sentry.
  - `docs/standards/stack.md` setup step 2 points to ADR 0003 instead of Sentry's wizard.
  - An E2E flow proves the page works with the analytics and Sentry scripts blocked (NFR-06 acceptance 2).
- Order: T01 and T02 both change `src/app/layout.tsx`, and T03's wording describes what they send, so tickets run in order T01 to T04 (planner). All four go to the builder (planner, per `docs/model-routing.md`).

### Round 2 (2026-12-05, during T01)

- The analytics script exists only on Vercel; locally and in CI `/_vercel/insights/script.js` returned 404, which failed 5 existing tests that allow no failed loads (3 in `motion.spec.ts` and `site-shell.spec.ts:417` "nothing fails to load, on /" were read; the fifth failure's name was not read before the log was overwritten). Owner chose: render the tag only when the build runs on Vercel (`VERCEL=1`, set by Vercel), so local and CI builds request nothing and every existing test stays as strict. The rule is unit-tested (`src/lib/analytics.test.ts`); `e2e/flows/launch-scripts.spec.ts` checks that a local build asks nothing of `/_vercel/`, nothing fails to load, and no cookie is set. The tag on a preview and the page working with it blocked (NFR-06 acceptance 2) move to the gate (owner).

### Round 3 (2026-12-05, during T02)

- Builder calls, for the owner to check:
  - The Sentry loader tag is deferred. Next.js's lint forbids synchronous scripts (`@next/next/no-sync-scripts`), and deferring keeps it off the first paint. The setup that sets `window.sentryOnLoad` stays an inline script before it, so it still runs first.
  - An address that is blank, not https, or not an address renders no Sentry tag.
  - CI builds have no loader address, so the E2E check of the blocked loader puts the tags a build with an address would render into the page, from `src/lib/sentry.ts`.

### Round 4 (2026-12-05, during T03)

- The approved privacy note named only the opening's tab flag, but the site keeps two: `opening` and `confetti` (`src/components/Motion.tsx`). Owner amended paragraph 3 to "…plus whether the opening and confetti have played in this tab." (owner). Ticket 03 updated.

### Round 5 (2026-12-05, during T04)

- ESLint's type-aware rules could not parse `e2e/load/home.js` (not in the TypeScript project; a k6 script imports k6's own modules). Owner chose: add `e2e/load/**` to `eslint.config.mjs`'s ignores, beside the kit folders; Prettier still formats it and k6 checks it when it runs (owner). `eslint.config.mjs` is outside ticket 04's list.
- Builder calls: `grafana/setup-k6-action` is pinned to v1.3.0 (`c47136d33d365efbeb9ae7266908b5dcf98cdece`, its latest release); the address and the secret reach k6 as environment variables, never pasted into the run line; the script accepts only an https origin.

### Round 6 (2026-12-23, owner feedback pass: polish round 1)

The owner asked for a better-looking site, kept VonnOS (direction "polish", not a new look), and approved all six changes on the board ([polish-round-1](../../design/polish-round-1/index.html); <https://claude.ai/artifact/7jmpe9VHgwe35Yzpq4vcKn>, private). Notes, in the owner's order:

1. First view: Awards opens beside Intro.exe, overlapping only its edge, and Intro.exe stays in front, so the intro reads in full on load (SITE-04 acceptance 3); on a wide screen the pair is centred. The photo sits level with the name from 640 px (SITE-02).
2. Desktop icon labels sit on a plate of `--edge`, so they read over clouds. The board showed 55%; the build uses 70%, because 55% gives about 3.5:1 for white text over a white cloud and NFR-04 needs 4.5:1 (builder call, same look).
3. The desktop copyright line is the same plate, not a bevelled box.
4. One secrets counter (PLAY-02): in the desktop view the tray's count is a button that opens the list and the floating tracker is not shown; on a phone the tracker is a trophy and the count, its name still "Secrets n/8".
5. Trophy captions break between words, never inside one (AWARD-04).
6. The tab title is "Vonn Salve, full-stack developer and project manager" and the page gets a description and link-preview text built only from the intro and about text. This replaces the tab-title decision of plan 01, ticket 04 (owner, 2026-11-25).

Not changed: the projects (owner), the tool letter tiles (owner decision C2, 2026-11-26). The owner will send a new profile photo; it goes in when it arrives.

Found while building: once Awards sat in its new place, its second award row came into view as the window opened, and the reveal treated that as the visitor reaching it, ending the opening early (`desktop-windows.spec.ts` MOTION-01 test, red 6 of 6). Content a desktop window shows as it pops open now stays still (`src/components/Motion.tsx`), as MOTION-01 already describes.

### Round 7 (2026-12-09, at the gate)

- Production follows `main`, not a separate `production` branch: Vercel's production branch was never changed from `main`, so https://vonn-salve.vercel.app already serves the redesign from `main` (checked 2026-12-09). Owner chose to keep it. This replaces Round 1's `production` branch: the site went live before the load test, and every merge to `main` now deploys to production at once. The load test still runs against a preview. The gate's launch item becomes the owner's word that the gate passed, with the verified SHA being `main`'s at that time (owner).
- Numbered 7 because the polish round (Round 6) reached `main` first. Seen again on 2026-12-23: merging #59 deployed `fbbab73` to production at once.

### Round 8 (2026-12-25, at the gate)

- Launch without Vercel Web Analytics and Sentry: both are left for after launch (owner, 2026-12-25, choosing "Launch without them" when asked how the sign-off should treat them). Neither was ever turned on: the Vercel project has `webAnalytics.enabledAt` null, and `NEXT_PUBLIC_SENTRY_LOADER_URL` is unset. The code for both stays as built and tested (T01, T02).
- NFR-05 and NFR-06 stay Approved in the PRD and are not met at launch; their gate items (error logging, visit counts, the analytics tag on a preview, Sentry's quota) are deferred, not passed.
- The privacy note claims only what the site does at launch: no visit counts, no error reports, no cookies, requests only to the site itself, and the device paragraph unchanged. Turning analytics or Sentry on brings its sentence back in the same change, and the note is checked against the live network log again (PRIV-01).
- Until analytics is turned on, the Vercel build still renders the analytics tag, so each live page load asks for `/_vercel/insights/script.js` and gets a 404 (seen 2026-12-23 and by the review). The page works normally (NFR-06 acceptance 2); the 404 goes when analytics is on.

### Round 9 (2026-12-25, after launch: the review's tray keyboard bug)

- The owner asked for the fix to the independent review's finding: in the desktop view Escape on the tray's count did not close the secrets list, and the list was 29 Tabs from the tray (5 Shift+Tabs), because it sits elsewhere in the page (NFR-04 acceptance 2, PLAY-02). Brought in by polish round 1 (Round 6, PR #59).
- How it works now: opening the list from the tray moves focus into it; Tab goes tray, the list's controls, then the tray's next control (Sound), and Shift+Tab back the same way; Escape closes the list from the tray as well as from inside it, focus on the tray. The page view's tracker is unchanged. The bridging was the builder's choice, reported to the owner in the PR.
- The review's other finding, Awards overlapping Intro.exe at 900 to 1279 px, is not part of this change.

### Round 10 (2026-12-25, after launch: Awards overlap at 900 to 1207 px)

- The independent review found Awards hidden under Intro.exe between 900 and 1279 px (224 px at 1024, 348 px at 900; full width resumes at 1208), against the first view in the design brief ("overlapping only its edge"). Shown a side-by-side of now and proposed at 900, 1024 and 1279 px, the owner chose "Shrink both" (2026-12-25).
- From 900 px (`DESKTOP_MIN`, SITE-01) to 1207 px Intro.exe and Awards open at equal, narrower widths (406 px each at 900, 468 at 1024), Intro.exe at x 120 and Awards overlapping its edge by 40 px; 1208 px and wider are unchanged. Below 900 px (the desktop view only by the switch) the old placement stays, as the pair would be too thin to read.
- The cost the owner accepted: at 900 px Intro.exe's terminal sits below the window's fold (scrolled inside it) and "Download Resume" wraps to two lines.
- An award's photo column gives way so its text keeps at least 10rem; at 900 px the text was 98 px and broke mid-word ("Blockchai-n"). The page view keeps the 260 px photo column.

## Design Spec

The privacy note follows the Links window on the approved board (`docs/design/board-A-redesign.html`): body text in the window's existing styles, a native disclosure, no new tokens. No other visual change.

## Tasks

- [x] T01 Vercel Web Analytics script tag and ADR 0003 in force (NFR-06, NFR-09) -> tickets/01-analytics.md
- [x] T02 Sentry Loader Script, errors only (NFR-05, NFR-09) -> tickets/02-sentry.md
- [x] T03 Privacy note in Links (PRIV-01) -> tickets/03-privacy.md
- [x] T04 k6 load test and manual workflow (NFR-02) -> tickets/04-load-test.md
- [x] Owner feedback pass, polish round 1 (SITE-02, SITE-04, AWARD-04, PLAY-02, MOTION-01, NFR-04) -> Decisions, Round 6
- [x] Tray keyboard fix from the gate review (PLAY-02, NFR-04) -> Decisions, Round 9
- [x] Awards overlap at 900 to 1207 px from the gate review (SITE-04, AWARD-03) -> Decisions, Round 10

## Out Of Scope

- Custom analytics events, Speed Insights, Sentry tracing and session replay.
- A custom or paid domain; any paid plan (NFR-03).
- New site behaviour to trigger test errors.
- Changes to the PRD; NFR-03 and NFR-07 are met by the owner's account settings, confirmed in the gate.
