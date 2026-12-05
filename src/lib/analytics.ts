// NFR-06, ADR 0003: Vercel Web Analytics by its script tag, with no npm package (NFR-09). The
// script is served by the deployment itself and counts page views only; deferred, so it never
// blocks the first paint, and the page works the same when it is blocked or missing. It exists
// only on Vercel, so only a build on Vercel (which sets VERCEL=1) renders the tag (owner,
// 2026-12-05); local and CI builds would only get a 404.
export type AnalyticsScript = { src: '/_vercel/insights/script.js'; defer: true };

export function analyticsScript(env: { VERCEL?: string | undefined }): AnalyticsScript | null {
  return env.VERCEL === '1' ? { src: '/_vercel/insights/script.js', defer: true } : null;
}
