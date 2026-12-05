import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Plan 02 T10, the quality gate in both views: NFR-04 (axe, keyboard), NFR-08 (reduced motion, no
// JavaScript), and NFR-01 (phones never download the desktop code; the desktop view does not
// shift from the page layout into the desktop layout). quality-gate.spec.ts covers the page view
// in depth; this flow adds the desktop view. No saved view: the width picks it (SITE-01).
test.use({ storageState: { cookies: [], origins: [] } });

const THEMES = ['light', 'dark'] as const;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 800 };
const ready = (page: Page) => page.locator('html[data-desktop-ready]');

async function openDesktop(page: Page) {
  await page.setViewportSize(desktop);
  await page.goto('/');
  await expect(ready(page)).toHaveCount(1, { timeout: 10_000 });
  await expect(page.locator('main > section#awards')).toBeVisible();
  await expect.poll(() => page.locator('main > section[data-pop]').count()).toBe(0);
}

// Responses for the desktop chunk (it alone sets the ready mark).
function watchDesktopChunk(page: Page) {
  const seen: string[] = [];
  page.on('response', async (response) => {
    if (!/\/_next\/static\/.*\.js/.test(response.url())) return;
    const body = await response.text().catch(() => '');
    if (body.includes('desktopReady')) seen.push(response.url());
  });
  return seen;
}

test.describe('NFR-04 axe in both views', () => {
  for (const theme of THEMES) {
    test(`page view at 390 px, ${theme}: no violations`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.setViewportSize(phone);
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.dataset['view'])).toBe('page');
      const result = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(result.violations).toEqual([]);
    });

    test(`desktop view at 1280 px, ${theme}: no violations`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await openDesktop(page);
      const result = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(result.violations).toEqual([]);
    });
  }
});

test('NFR-04 keyboard, desktop view: Tab reaches the menu, the icons, the taskbar and the windows', async ({
  page,
}) => {
  await openDesktop(page);
  const wanted = await page
    .locator(
      '[data-desk-bar] button, [data-desk-icon], main > section:not([hidden]) [data-win-action]',
    )
    .evaluateAll((all) =>
      all.map((el, i) => {
        el.setAttribute('data-q', String(i));
        return String(i);
      }),
    );
  const reached = new Set<string>();
  for (let i = 0; i < 200 && reached.size < wanted.length; i += 1) {
    await page.keyboard.press('Tab');
    const q = await page.evaluate(
      () => (document.activeElement as HTMLElement | null)?.dataset['q'],
    );
    if (q) reached.add(q);
  }
  expect(wanted.filter((q) => !reached.has(q))).toEqual([]);
});

test.describe('NFR-08 reduced motion in both views', () => {
  for (const [name, size] of [
    ['page view', phone],
    ['desktop view', desktop],
  ] as const) {
    test(`${name}: nothing animates`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize(size);
      await page.goto('/');
      if (size === desktop) await expect(ready(page)).toHaveCount(1, { timeout: 10_000 });
      await page.waitForLoadState('load');
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    });
  }
});

test.describe('NFR-08 without JavaScript, both widths: all content shows', () => {
  test.use({ javaScriptEnabled: false });
  for (const size of [phone, desktop]) {
    test(`${size.width} px`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      for (const section of await page.locator('main > section').all()) {
        await expect(section).toBeVisible();
      }
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('#work li[data-project]').first()).toBeVisible();
    });
  }
});

test.describe('NFR-01 in both views', () => {
  test('a phone in the page view never downloads the desktop code', async ({ page }) => {
    const chunks = watchDesktopChunk(page);
    await page.setViewportSize(phone);
    await page.goto('/');
    await page.waitForLoadState('load');
    await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
    expect(chunks).toEqual([]);
  });

  test('the desktop view stays unseen until ready, so the layout never jumps', async ({ page }) => {
    // Visibility of the page wrapper on every frame from the first paint to ready.
    await page.addInitScript(() => {
      const w = window as unknown as { seenBeforeReady: boolean };
      w.seenBeforeReady = false;
      const look = () => {
        const html = document.documentElement;
        const main = document.querySelector('main');
        if (html.hasAttribute('data-desktop-ready')) return;
        if (main && getComputedStyle(main).visibility === 'visible') w.seenBeforeReady = true;
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await openDesktop(page);
    expect(
      await page.evaluate(
        () => (window as unknown as { seenBeforeReady: boolean }).seenBeforeReady,
      ),
    ).toBe(false);
    // Once ready it shows, already in the desktop layout (main itself has no box there).
    await expect(page.locator('main > section#welcome')).toBeVisible();
  });

  test('error: if the desktop never loads, the page layout shows within 3 s', async ({ page }) => {
    await page.route(/\/_next\/static\/.*\.js/, async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes('desktopReady')) await route.abort();
      else await route.fulfill({ response, body });
    });
    await page.setViewportSize(desktop);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 3_000 });
    await expect(ready(page)).toHaveCount(0);
  });
});
