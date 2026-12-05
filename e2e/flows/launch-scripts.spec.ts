import { test, expect, type Page } from '@playwright/test';
import { sentryScripts } from '../../src/lib/sentry';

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

// NFR-05 (Sentry's Loader Script, ADR 0003). CI builds have no loader address, so these tests put
// the tags a build with one would render into the page, from src/lib/sentry.ts.
const LOADER = 'https://js.sentry-cdn.com/0123456789abcdef.min.js';

async function withSentryTags(page: Page) {
  const tags = sentryScripts(LOADER);
  if (!tags) throw new Error('fixture: the test loader address renders tags');
  const html = `<script>${tags.setup}</script><script src="${tags.loader.src}" crossorigin="${tags.loader.crossOrigin}" defer></script>`;
  await page.route('/', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace('</head>', `${html}</head>`);
    await route.fulfill({ response, body });
  });
}

test.describe('NFR-05 Sentry loader', () => {
  test('error: with Sentry blocked the page works normally', async ({ page }) => {
    const errors: string[] = [];
    const asked: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await withSentryTags(page);
    await page.route(/^https:\/\/js\.sentry-cdn\.com\//, async (route) => {
      asked.push(route.request().url());
      await route.abort();
    });
    await page.setViewportSize(desktop);
    await page.goto('/');
    await expect(page.locator('html[data-desktop-ready]')).toHaveCount(1, { timeout: 10_000 });
    expect(asked).toEqual([LOADER]);
    await page
      .getByRole('navigation', { name: 'Taskbar' })
      .getByRole('button', { name: 'View as page' })
      .click();
    for (const id of ['welcome', 'awards', 'work', 'tools', 'links']) {
      await expect(page.locator(`main > section#${id}`)).toBeVisible();
    }
    const input = page.getByRole('textbox', { name: 'Terminal' });
    await input.fill('help');
    await input.press('Enter');
    await expect(page.getByRole('log')).not.toBeEmpty();
    expect(errors).toEqual([]);
  });
});
