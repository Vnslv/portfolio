import { describe, expect, it } from 'vitest';
import { analyticsScript } from './analytics';

// NFR-06 (ADR 0003): Vercel Web Analytics by its script tag, page views only, with no npm package
// (NFR-09). The script exists only on Vercel, so only a build on Vercel renders the tag (owner,
// 2026-12-05); local and CI builds request nothing. The tag carries nothing about the visitor.
describe('analyticsScript', () => {
  it('on a Vercel build: the deployment’s own analytics script, deferred', () => {
    expect(analyticsScript({ VERCEL: '1' })).toEqual({
      src: '/_vercel/insights/script.js',
      defer: true,
    });
  });

  it('anywhere else: no tag', () => {
    expect(analyticsScript({})).toBeNull();
    expect(analyticsScript({ VERCEL: '' })).toBeNull();
    expect(analyticsScript({ VERCEL: '0' })).toBeNull();
  });
});
