// NFR-05, ADR 0003: Sentry's Loader Script, with no npm package (NFR-09). The loader's address is
// the public NEXT_PUBLIC_SENTRY_LOADER_URL, read when the page is built; without a usable https
// address no Sentry tag renders and the site runs without it. The loader is deferred, so it never
// blocks the first paint, and fetches Sentry's browser SDK only when an error happens.
//
// Its settings go through window.sentryOnLoad, set before the loader, as Sentry's docs show:
// errors only, with no personal data (sendDefaultPii off; no dataCollection, which would send the
// IP address), no tracing and no session replay. A constant string, never visitor input.
export const SENTRY_SETUP =
  'window.sentryOnLoad=function(){Sentry.init({sendDefaultPii:false,tracesSampleRate:0,replaysSessionSampleRate:0,replaysOnErrorSampleRate:0})};';

export type SentryScripts = {
  setup: typeof SENTRY_SETUP;
  loader: { src: string; crossOrigin: 'anonymous'; defer: true };
};

export function sentryScripts(address: string | undefined): SentryScripts | null {
  const value = address?.trim();
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol !== 'https:') return null;
  return { setup: SENTRY_SETUP, loader: { src: url.href, crossOrigin: 'anonymous', defer: true } };
}
