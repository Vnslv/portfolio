# Plan 03 Gate

**Status:** In progress

## Checklist

- [ ] Every PRD ID in scope has a passing evidence row and an E2E flow (`e2e/flows/`), or a gate item below where its acceptance is a dashboard check.
- [ ] `ci-pass` is green on the final commit.
- [ ] Production gate items done and confirmed by the owner ([production checklist](../../standards/production-checklist.md#gate-items)).
- [ ] Independent review in a fresh session: owed.
- [ ] Verified SHA: owed
- [ ] Launched on the owner's word: owed (production deploys from `main`, plan Round 7; the owner confirms the gate passed).

## Production Gate Items

- [ ] **Spending caps:** Vercel (Hobby), Vercel Web Analytics and Sentry (free plan) have no payment method and no paid add-on (NFR-03).
- [ ] **API limits:** no API is called; Sentry's free event quota is the only limit, confirmed in its dashboard (NFR-03).
- [x] **Load test:** the `load` workflow at 50 virtual users against a preview finishes with no failed requests; p95 and error rate recorded in `evidence.md` (NFR-02). First, prove the threshold can fail: one run without the bypass secret must fail on the threshold (red): the preview answers 302 to Vercel's login, and the script follows no redirect and counts only a 200 (seen 2026-12-23; before the fix the run followed the redirect to a login page answering 200 and passed), then the real run passes (green); T04 could not run k6. Done 2026-12-24: red in Actions run 51578535015, green in 51614926180 (p95 60.79 ms, 0 failed; evidence.md).
- [ ] **Error logging:** a test error sent from the browser console on a preview appears in Sentry, and the report holds no secrets (NFR-05).
- [ ] **Visit counts:** a visit to the live site appears in the Vercel Web Analytics dashboard (NFR-06 acceptance 1).
- [ ] **Analytics tag on Vercel:** on a preview the network log shows `/_vercel/insights/script.js` loaded once; with it blocked (browser request blocking) the page works normally: all five sections, the view switch and the terminal (NFR-06 acceptance 2; owner, Round 2).
- [ ] **Privacy note matches:** on the live site the browser's network log shows requests only to the site, its `/_vercel/insights/` routes and Sentry, and no cookies; the note says the same (PRIV-01 acceptance 2 and 4).
- [ ] **Non-commercial:** the site offers nothing for sale (NFR-07).

## Owed

Everything the owner will supply. Each item names the file or setting that takes it.

- [x] Approve or edit the privacy wording (approved as drafted, 2026-12-05) drafted in ticket 03: `tickets/03-privacy.md`, then `src/content/privacy.ts`.
- [x] Accept ADR 0003: `docs/adr/0003-third-party-scripts.md` status (accepted, 2026-12-05).
- [ ] Vercel account (Hobby) and project from the GitHub repo; production branch `main` (plan Round 7): Vercel dashboard. The project exists (`vonn-salve`, team `innovaire`, live at https://vonn-salve.vercel.app); the owner confirms the team is on the Hobby plan.
- [ ] Turn on Web Analytics for the project: Vercel dashboard.
- [ ] Sentry account (free plan) and a Browser JavaScript project; Loader Script set to errors only; "Prevent Storing of IP Addresses" on: Sentry dashboard.
- [ ] `NEXT_PUBLIC_SENTRY_LOADER_URL` (the Loader Script address) for Preview and Production: Vercel project environment variables.
- [ ] Protection Bypass for Automation secret: Vercel Deployment Protection settings, saved as the GitHub Actions secret `VERCEL_AUTOMATION_BYPASS_SECRET`.
- [x] ~~Create and update the `production` branch at launch: GitHub.~~ Not needed: production follows `main` (plan Round 7).
