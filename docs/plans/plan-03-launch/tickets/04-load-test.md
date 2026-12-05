# Ticket 04: k6 load test and manual workflow

**PRD IDs:** NFR-02
**Route:** builder (see `docs/model-routing.md`)
**E2E flow:** none (no UI); the load test itself is `e2e/load/home.js`

## Read List

- `AGENTS.md`
- `docs/standards/production-checklist.md` (Load test gate item)
- `e2e/load/README.md`
- `.github/workflows/kit-selftest.yml` (pinning and permissions style)
- `scripts/check-workflows.mjs`
- Vercel's Protection Bypass for Automation: https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation
- k6 thresholds docs: https://grafana.com/docs/k6/latest/using-k6/thresholds/
- `docs/PRD.md`: only NFR-02

## Files Allowed

- `e2e/load/home.js` (new)
- `e2e/load/README.md`
- `.github/workflows/load.yml` (new)

## Rules

- `.claude/rules/testing.md`
- `.claude/rules/security.md`

## Acceptance Criteria

- NFR-02 acceptance 1, run at the gate: 50 concurrent virtual users for 2 minutes against a preview; the run fails on any failed request (`http_req_failed` threshold `rate==0`) and prints p95.
- Ticket detail: each virtual user loads the page and the same-origin scripts and styles it references, sending the `x-vercel-protection-bypass` header from the `VERCEL_AUTOMATION_BYPASS_SECRET` secret.
- Ticket detail: `load.yml` runs only on `workflow_dispatch`, takes the preview address as an input, pins every action to a full commit SHA, uses `permissions: contents: read`, and never prints the secret.

## Tests First

1. `node scripts/check-workflows.mjs` passes with `load.yml`.
2. The script refuses to start without a `BASE_URL` (exits with a clear message), checked by running it, or recorded as skipped if k6 is not installed.
3. Red then green of the threshold: recorded at the gate's first run (a workflow_dispatch workflow can only run once its file is on `main`); the ticket's evidence row says so.

## Done When

- Tests above red then green, recorded in the evidence row.
- `pnpm check` and `PORT=3100 pnpm test:e2e` pass.
- Evidence row appended.

## Stop Conditions

- Conflict with the PRD, a missing fact (for example an action without a release to pin), or a needed file outside "Files Allowed".
