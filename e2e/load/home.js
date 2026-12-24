// NFR-02: 50 concurrent visitors on a preview deploy, with no failed request. Run by the manual
// `load` workflow (plan 03 ticket 04), or locally with k6:
//   BASE_URL=https://<preview>.vercel.app BYPASS=<secret> k6 run e2e/load/home.js
// BYPASS is Vercel's Protection Bypass for Automation secret, sent as a header so the preview's
// login lets the test through. It is never printed.
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = (__ENV.BASE_URL ?? '').trim().replace(/\/+$/, '');
if (!/^https:\/\/[^/\s]+$/.test(BASE_URL)) {
  throw new Error(
    'load: set BASE_URL to the preview deploy, for example https://<name>.vercel.app',
  );
}
const params = __ENV.BYPASS ? { headers: { 'x-vercel-protection-bypass': __ENV.BYPASS } } : {};

// Only a 200 counts. Without the secret a preview answers 302 to Vercel's login, which answers 200
// (seen 2026-12-23); followed, that redirect turned a locked preview into a passing run. So no
// redirect is followed, and a 3xx is a failed request.
http.setResponseCallback(http.expectedStatuses(200));

// 50 virtual users for 2 minutes (NFR-02; e2e/load/README.md). Any failed request fails the run.
// Each one reads for 3 to 7 seconds between visits, as a visitor would. Without the pause the first
// run (2026-12-24) sent 807,070 requests in 2 minutes, a large share of a free plan's monthly
// allowance (NFR-03); with it a 2-minute run sends about 1,100 (locked) to 15,000 (open).
const PAUSE_MIN_S = 3;
const PAUSE_MAX_S = 7;
export const options = {
  maxRedirects: 0,
  vus: 50,
  duration: '2m',
  thresholds: {
    http_req_failed: ['rate==0'],
    checks: ['rate==1'],
  },
  summaryTrendStats: ['avg', 'p(95)', 'max'],
};

// A visit: the page, then the site's own scripts and styles it names.
export default function visit() {
  const page = http.get(`${BASE_URL}/`, params);
  check(page, { 'page: 200': (r) => r.status === 200 });
  const body = typeof page.body === 'string' ? page.body : '';
  const assets = [
    ...new Set(
      [...body.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]),
    ),
  ];
  const responses = http.batch(assets.map((path) => ['GET', `${BASE_URL}${path}`, null, params]));
  for (const response of responses) {
    check(response, { 'asset: 200': (r) => r.status === 200 });
  }
  sleep(PAUSE_MIN_S + Math.random() * (PAUSE_MAX_S - PAUSE_MIN_S));
}
