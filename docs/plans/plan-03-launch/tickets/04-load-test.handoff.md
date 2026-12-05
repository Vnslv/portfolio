# Handoff: ticket 04 k6 load test and manual workflow

**Route:** builder (sonnet) per `docs/model-routing.md`
**Ticket:** `docs/plans/plan-03-launch/tickets/04-load-test.md`
**PRD IDs:** NFR-02

## Read Only These

- `AGENTS.md`
- `docs/standards/production-checklist.md` (Load test gate item)
- `e2e/load/README.md`
- `.github/workflows/kit-selftest.yml` (pinning and permissions style)
- `scripts/check-workflows.mjs`
- Vercel's Protection Bypass for Automation: https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation
- k6 thresholds docs: https://grafana.com/docs/k6/latest/using-k6/thresholds/
- `docs/PRD.md`: only NFR-02

## Rules To Follow

- `.claude/rules/testing.md`
- `.claude/rules/security.md`

## Files You May Change

- `e2e/load/home.js` (new)
- `e2e/load/README.md`
- `.github/workflows/load.yml` (new)

## Tests First (in order)

1. `node scripts/check-workflows.mjs` passes with `load.yml`.
2. The script refuses to start without a `BASE_URL` (exits with a clear message), checked by running it, or recorded as skipped if k6 is not installed.
3. Red then green of the threshold: recorded at the gate's first run (a workflow_dispatch workflow can only run once its file is on `main`); the ticket's evidence row says so.

## Done When

- The ticket's Acceptance Criteria, by reference.
- `pnpm check` passes; paste the result lines.
- Your row is appended to `docs/plans/plan-03-launch/evidence.md`.

## Do Not Touch

- `docs/PRD.md`, ADRs, rules, standards, other tickets. Installing k6 or anything else on the machine without the owner's OK.

## Stop And Report If

- Anything here conflicts with the PRD, a fact is missing, or the change needs a file not listed above.

## Progress (updated at each checkpoint)

- Done: nothing yet
- Next: reply with the file list and test list

Reply with your file list and test list, then wait for "go".
