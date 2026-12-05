# ADR 0003: Analytics and error logging by script tag, with no npm package

**Date:** 2026-12-05
**Status:** Accepted (owner, 2026-12-05)
**PRD IDs:** NFR-05, NFR-06, NFR-09, PRIV-01, NFR-01

## Context

NFR-06 counts visits with Vercel Web Analytics and NFR-05 reports errors to Sentry. NFR-09's acceptance keeps the runtime `dependencies` in `package.json` to `next`, `react` and `react-dom`, and CI enforces it (`scripts/check-deps.mjs`). Both services' recommended installs are npm packages (`@vercel/analytics`, `@sentry/nextjs`). Both also offer an install without a package: Vercel's HTML quickstart loads `/_vercel/insights/script.js` from the deployment itself ([Vercel docs](https://vercel.com/docs/analytics/quickstart?framework=html)), and Sentry's Loader Script loads its browser SDK from Sentry's CDN, by default only when an error happens ([Sentry docs](https://docs.sentry.io/platforms/javascript/install/loader/)). The site is fully static (`next.config.ts` is empty; there are no API routes), so there are no server errors to report. `docs/standards/stack.md` setup step 2 says to add Sentry with its wizard.

## Decision

Load both services by script tag from `src/app/layout.tsx`, with no npm package. Vercel Web Analytics: the deferred `/_vercel/insights/script.js` tag, page views only. Sentry: the Loader Script, whose address is the public `NEXT_PUBLIC_SENTRY_LOADER_URL`, errors only, with no tracing, no session replay and `sendDefaultPii` off; without the variable no Sentry tag is rendered. `stack.md` setup step 2 points here.

Owner picked this on 2026-12-05 (plan 03, Round 1).

## Alternatives

- **The two npm packages.** The officially recommended route, with React-aware error capture, but it breaks NFR-09's acceptance and would need a PRD change, and `@sentry/nextjs` adds noticeable script weight against NFR-01.
- **Leave NFR-05 and NFR-06 open in grill-spec.** Delays the launch without new facts.

## Consequences

- Easier: NFR-09 and its CI check stay unchanged; Sentry's code downloads only when an error happens, so page speed (NFR-01) is barely touched.
- Harder: Sentry's Loader Script has generic browser capture only, with no React-specific features; it loads from Sentry's servers, which the privacy note (PRIV-01) must say; stack traces of minified files need source maps, which this plan does not upload.
- Revisit if errors in production cannot be traced without React context or source maps, or if Vercel or Sentry drop the script-tag install.
