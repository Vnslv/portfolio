import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { sentryScripts, SENTRY_SETUP } from './sentry';

// NFR-05 (ADR 0003): Sentry's Loader Script, errors only, with no npm package (NFR-09). Its address
// is the public NEXT_PUBLIC_SENTRY_LOADER_URL; without a usable one there is no Sentry at all.
const LOADER = 'https://js.sentry-cdn.com/0123456789abcdef.min.js';

describe('sentryScripts', () => {
  it('with a loader address: the setup first, then the loader, deferred and loaded anonymously', () => {
    expect(sentryScripts(LOADER)).toEqual({
      setup: SENTRY_SETUP,
      loader: { src: LOADER, crossOrigin: 'anonymous', defer: true },
    });
  });

  it('without an address, or a blank one: no tags', () => {
    expect(sentryScripts(undefined)).toBeNull();
    expect(sentryScripts('')).toBeNull();
    expect(sentryScripts('   ')).toBeNull();
  });

  it('error: an address that is not https, or not an address, renders no tags', () => {
    expect(sentryScripts('http://js.sentry-cdn.com/0123456789abcdef.min.js')).toBeNull();
    expect(sentryScripts('javascript:alert(1)')).toBeNull();
    expect(sentryScripts('not a url')).toBeNull();
  });
});

describe('SENTRY_SETUP', () => {
  // Runs the setup as the browser would, then the hook the loader calls once the SDK is in.
  function initOptions() {
    const init = vi.fn();
    const sandbox = { window: {} as { sentryOnLoad?: () => void }, Sentry: { init } };
    runInNewContext(SENTRY_SETUP, sandbox);
    runInNewContext('window.sentryOnLoad()', sandbox);
    return init.mock.calls[0]?.[0] as Record<string, unknown>;
  }

  it('reports errors with no personal data (NFR-05 acceptance 2)', () => {
    expect(initOptions()).toMatchObject({ sendDefaultPii: false });
    expect(initOptions()).not.toHaveProperty('dataCollection');
  });

  it('turns off tracing and session replay', () => {
    expect(initOptions()).toMatchObject({
      tracesSampleRate: 0,
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate: 0,
    });
  });
});
