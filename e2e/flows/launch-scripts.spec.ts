import { test, expect } from '@playwright/test';

// NFR-06 (Vercel Web Analytics by script tag, ADR 0003). The script exists only on Vercel, so only
// a build on Vercel renders its tag (owner, 2026-12-05; the rule is unit-tested in
// src/lib/analytics.test.ts). Here, on a local or CI build: nothing is asked of Vercel's analytics,
// nothing fails to load, and the page sets no cookies (PRIV-01 acceptance 4). The tag on a preview,
// and the page working with it blocked (NFR-06 acceptance 2), are gate items. No saved view: the
// width picks it (SITE-01).
test.use({ storageState: { cookies: [], origins: [] } });

const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 800 };

test.describe('NFR-06 analytics off Vercel', () => {
  for (const [name, size] of [
    ['page view', phone],
    ['desktop view', desktop],
  ] as const) {
    test(`${name}: nothing is asked of Vercel's analytics and nothing fails to load`, async ({
      page,
    }) => {
      const asked: string[] = [];
      const failed: string[] = [];
      page.on('request', (r) => {
        if (new URL(r.url()).pathname.startsWith('/_vercel/')) asked.push(r.url());
      });
      page.on('response', (r) => {
        if (r.status() >= 400) failed.push(r.url());
      });
      await page.setViewportSize(size);
      await page.goto('/');
      await page.waitForLoadState('load');
      expect(asked).toEqual([]);
      expect(failed).toEqual([]);
    });
  }

  test('the page sets no cookies', async ({ page, context }) => {
    await page.goto('/');
    await page.waitForLoadState('load');
    expect(await context.cookies()).toEqual([]);
  });
});
