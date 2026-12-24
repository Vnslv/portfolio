# Load Tests

One k6 script per critical flow, run against a preview deploy before promotion (see the gate items in `docs/standards/production-checklist.md`). The virtual-user target comes from the PRD's concurrent-user `NFR-` ID.

## Home page (NFR-02)

`home.js` runs 50 virtual users for 2 minutes. Each visit loads the page and the site's own scripts and styles it names. The run fails on any failed request or failed check, and prints p95. Only a 200 counts and no redirect is followed: a locked preview answers 302 to Vercel's login page, which itself answers 200, so following it would pass without testing the site. Each virtual user pauses 3 to 7 seconds between visits, as a reader would: without it the first run sent 807,070 requests in 2 minutes, a large share of a free plan's monthly allowance (NFR-03).

On GitHub: Actions, `load`, Run workflow, with the preview's address. The workflow reads the `VERCEL_AUTOMATION_BYPASS_SECRET` secret (Vercel, Deployment Protection, Protection Bypass for Automation) to pass the preview's login. A manual workflow can only be started once its file is on `main`.

Locally, with k6 installed:

```bash
BASE_URL=https://<preview>.vercel.app BYPASS=<secret> k6 run e2e/load/home.js
```

Record p95 latency and error rate in the plan's `evidence.md`.
