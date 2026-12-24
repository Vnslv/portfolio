# Plan 03 Gate

**Status:** Launched (2026-12-25)

## Checklist

- [x] Every PRD ID in scope has a passing evidence row and an E2E flow (`e2e/flows/`), or a gate item below where its acceptance is a dashboard check. NFR-05 and NFR-06 deferred to after launch (owner, plan Round 8).
- [x] `ci-pass` is green on the final commit: `ci` run 51653518583 on `2c5c63f` (main after PR #64), every job passed.
- [x] Production gate items done and confirmed by the owner ([production checklist](../../standards/production-checklist.md#gate-items)): all ticked below, those for Web Analytics and Sentry deferred (plan Round 8); the owner signed off on 2026-12-25 ("just review and sign off").
- [x] Independent review in a fresh session: done 2026-12-25 by a reviewer agent with a fresh context. Verdict fail, only on NFR-05, NFR-06 and the privacy note, which Round 8 then settled; `pnpm check` and all 572 E2E tests passed on `75b20c5` (evidence.md).
- [x] Verified SHA: 2c5c63f2162aa0a543065bb1d2861ded5333b098 (main after PR #64; `ci` and `kit-selftest` passed on it, live on https://vonn-salve.vercel.app, 2026-12-25)
- [x] Launched on the owner's word: production deploys from `main` (plan Round 7); the owner said to sign off and chose "Launch without them" (plan Round 8), then merged PR #64 on 2026-12-25.

## Production Gate Items

- [x] **Spending caps:** Vercel (Hobby), Vercel Web Analytics and Sentry (free plan) have no payment method and no paid add-on (NFR-03). Vercel: the team `innovaire` is on Hobby (Vercel MCP, 2026-12-24), and Hobby cannot buy more usage; the owner signed off on 2026-12-25. Sentry: no account, deferred (plan Round 8).
- [x] ~~**API limits:** no API is called; Sentry's free event quota is the only limit, confirmed in its dashboard (NFR-03).~~ Deferred to after launch (owner, plan Round 8).
- [x] **Load test:** the `load` workflow at 50 virtual users against a preview finishes with no failed requests; p95 and error rate recorded in `evidence.md` (NFR-02). First, prove the threshold can fail: one run without the bypass secret must fail on the threshold (red): the preview answers 302 to Vercel's login, and the script follows no redirect and counts only a 200 (seen 2026-12-23; before the fix the run followed the redirect to a login page answering 200 and passed), then the real run passes (green); T04 could not run k6. Done 2026-12-24: red in Actions run 51578535015, green in 51614926180 (p95 60.79 ms, 0 failed; evidence.md).
- [x] ~~**Error logging:** a test error sent from the browser console on a preview appears in Sentry, and the report holds no secrets (NFR-05).~~ Deferred to after launch (owner, plan Round 8).
- [x] ~~**Visit counts:** a visit to the live site appears in the Vercel Web Analytics dashboard (NFR-06 acceptance 1).~~ Deferred to after launch (owner, plan Round 8).
- [x] ~~**Analytics tag on Vercel:** on a preview the network log shows `/_vercel/insights/script.js` loaded once; with it blocked (browser request blocking) the page works normally: all five sections, the view switch and the terminal (NFR-06 acceptance 2; owner, Round 2).~~ Deferred to after launch (owner, plan Round 8).
- [x] **Privacy note matches:** on the live site the browser's network log shows requests only to the site, its `/_vercel/insights/` routes and Sentry, and no cookies; the note says the same (PRIV-01 acceptance 2 and 4). At launch the note claims no analytics and no Sentry (plan Round 8); checked on the live site after this wording deployed: on `2c5c63f`, requests only to `vonn-salve.vercel.app` (its `/_vercel/insights/script.js` answers 404, so no visit is counted), no Sentry tag, 0 cookies, at 1280 and 390 px (evidence.md, 2026-12-25).
- [x] **Non-commercial:** the site offers nothing for sale (NFR-07). Nothing for sale on the live site (evidence.md, 2026-12-23); the owner signed off on 2026-12-25.

## Owed

Everything the owner will supply. Each item names the file or setting that takes it.

- [x] Approve or edit the privacy wording (approved as drafted, 2026-12-05) drafted in ticket 03: `tickets/03-privacy.md`, then `src/content/privacy.ts`.
- [x] Accept ADR 0003: `docs/adr/0003-third-party-scripts.md` status (accepted, 2026-12-05).
- [x] Vercel account (Hobby) and project from the GitHub repo; production branch `main` (plan Round 7): Vercel dashboard. The project exists (`vonn-salve`, team `innovaire`, live at https://vonn-salve.vercel.app); the owner confirms the team is on the Hobby plan. Hobby, seen through the Vercel MCP on 2026-12-24.
- [x] ~~Turn on Web Analytics for the project: Vercel dashboard.~~ Deferred to after launch (owner, plan Round 8).
- [x] ~~Sentry account (free plan) and a Browser JavaScript project; Loader Script set to errors only; "Prevent Storing of IP Addresses" on: Sentry dashboard.~~ Deferred to after launch (owner, plan Round 8).
- [x] ~~`NEXT_PUBLIC_SENTRY_LOADER_URL` (the Loader Script address) for Preview and Production: Vercel project environment variables.~~ Deferred to after launch (owner, plan Round 8).
- [x] Protection Bypass for Automation secret: Vercel Deployment Protection settings, saved as the GitHub Actions secret `VERCEL_AUTOMATION_BYPASS_SECRET`. Made through the Vercel MCP and saved on 2026-12-24.
- [x] ~~Create and update the `production` branch at launch: GitHub.~~ Not needed: production follows `main` (plan Round 7).
