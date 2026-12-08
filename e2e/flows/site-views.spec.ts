import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { awards } from '../../src/content/awards';
import { sectionsFor } from '../../src/lib/awards';

// SITE-01 (the two views and the switch), PLAY-01 (`desktop` and `page`) and ADR 0002 (first paint
// is the page layout; the desktop layer loads only in the desktop view and its failure keeps the
// page view).
// No saved view, so the width picks (the config saves the page view for the other flows).
test.use({ storageState: { cookies: [], origins: [] } });

const phone = { width: 390, height: 800 };
const desktop = { width: 1280, height: 800 };
const ids = sectionsFor(awards).map((s) => s.id);

const view = (page: Page) => page.evaluate(() => document.documentElement.dataset['view']);
const ready = (page: Page) =>
  page.evaluate(() => 'desktopReady' in document.documentElement.dataset);
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('view'));
// The intro's switch; the taskbar has one too from 1000 px (owner, plan Round 7).
const introSwitch = (page: Page) => page.locator('#welcome [data-view-slot] button');

// The desktop layer's script is the one that sets the ready mark; it is told apart by that.
function watchDesktopChunk(page: Page) {
  const seen: string[] = [];
  page.on('response', async (response) => {
    if (!/\/_next\/static\/.*\.js/.test(response.url())) return;
    const body = await response.text().catch(() => '');
    if (body.includes('desktopReady')) seen.push(response.url());
  });
  return seen;
}

async function sectionsInOrder(page: Page) {
  const found = await page.locator('main > section').evaluateAll((all) =>
    all.map((s) => ({
      id: s.id,
      shown: !(s as HTMLElement).hidden && s.getClientRects().length > 0,
    })),
  );
  expect(found.map((s) => s.id)).toEqual(ids);
  expect(found.every((s) => s.shown)).toBe(true);
}

test.describe('SITE-01 two views', () => {
  test('below 900 px: the page view, no desktop layer until "Try the desktop", which is remembered', async ({
    page,
  }) => {
    await page.setViewportSize(phone);
    const chunks = watchDesktopChunk(page);
    await page.goto('/');
    await expect(introSwitch(page)).toHaveText('Try the desktop');
    expect(await view(page)).toBe('page');
    await page.waitForLoadState('load');
    expect(chunks).toEqual([]);
    expect(await ready(page)).toBe(false);
    // The taskbar's switch shows only from 1000 px (owner, plan Round 7).
    await expect(page.locator('nav [data-view-slot] button')).toBeHidden();

    await introSwitch(page).click();
    expect(await view(page)).toBe('desktop');
    await expect.poll(() => ready(page)).toBe(true);
    // Responses are read as they arrive, so the count is waited for.
    await expect.poll(() => chunks.length).toBeGreaterThan(0);
    await expect(introSwitch(page)).toHaveText('View as page');
    expect(await saved(page)).toBe('desktop');

    await page.reload();
    expect(await view(page)).toBe('desktop');
    await expect.poll(() => ready(page)).toBe(true);
  });

  test('900 px or wider: the desktop view; "View as page" switches back and is remembered', async ({
    page,
  }) => {
    await page.setViewportSize(desktop);
    await page.goto('/');
    expect(await view(page)).toBe('desktop');
    await expect.poll(() => ready(page)).toBe(true);
    // The desktop's own taskbar has View as page (SITE-04); back in the page view, the page's
    // taskbar has the switch again.
    await page
      .getByRole('navigation', { name: 'Taskbar' })
      .getByRole('button', { name: 'View as page' })
      .click();
    expect(await view(page)).toBe('page');
    await expect.poll(() => ready(page)).toBe(false);
    await expect(page.locator('nav [data-view-slot] button')).toHaveText('Try the desktop');
    await expect(introSwitch(page)).toHaveText('Try the desktop');
    expect(await saved(page)).toBe('page');
    await page.reload();
    expect(await view(page)).toBe('page');
    await expect(introSwitch(page)).toHaveText('Try the desktop');
    expect(await ready(page)).toBe(false);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('900 px exactly opens the desktop view; 899 px the page view', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 800 });
    await page.goto('/');
    expect(await view(page)).toBe('desktop');
    // The page taskbar is full at 900 px: its switch shows from 1000 px (owner, 2026-12-04).
    await expect(introSwitch(page)).toHaveText('View as page');
    await expect(page.locator('nav [data-view-slot] button')).toBeHidden();
    await page.setViewportSize({ width: 899, height: 800 });
    await page.reload();
    expect(await view(page)).toBe('page');
  });

  test('resizing never switches views, and links never change the saved view', async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.goto('/');
    await expect.poll(() => ready(page)).toBe(true);
    await page.setViewportSize(phone);
    await page.waitForTimeout(300);
    expect(await view(page)).toBe('desktop');
    await page.setViewportSize(desktop);
    // In the desktop view the Awards window overlaps the intro, so its link is used by keyboard.
    await page.locator('#welcome a[href="#work"]').focus();
    await page.keyboard.press('Enter');
    // The desktop's taskbar has window buttons, not section links (SITE-04), so the intro's link
    // is the link used here.
    expect(await view(page)).toBe('desktop');
    expect(await saved(page)).toBeNull();
  });

  test('the terminal switches views with desktop and page (PLAY-01)', async ({ page }) => {
    await page.setViewportSize(phone);
    await page.goto('/');
    const terminal = page.getByRole('textbox', { name: 'Terminal' });
    await terminal.fill('desktop');
    await terminal.press('Enter');
    await expect(page.locator('#welcome [data-terminal]')).toContainText('Desktop view');
    expect(await view(page)).toBe('desktop');
    await expect.poll(() => ready(page)).toBe(true);
    await terminal.fill('page');
    await terminal.press('Enter');
    await expect(page.locator('#welcome [data-terminal]')).toContainText('Page view');
    expect(await view(page)).toBe('page');
    expect(await saved(page)).toBe('page');
  });

  for (const size of [phone, desktop]) {
    test(`without JavaScript every section shows, in order (${size.width} px)`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport: size });
      const page = await context.newPage();
      await page.goto('/');
      await sectionsInOrder(page);
      // No other view to go to: the switch is not there, only its invisible size copies.
      await expect(page.locator('[data-view-slot] button')).toHaveCount(0);
      await context.close();
    });
  }

  test('when the desktop layer cannot load, the page view stays usable and nothing is hidden', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'warning') warnings.push(m.text());
    });
    await page.route(/\/_next\/static\/.*\.js/, async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes('desktopReady')) await route.abort();
      else await route.fulfill({ response, body });
    });
    await page.setViewportSize(desktop);
    await page.goto('/');
    expect(await view(page)).toBe('desktop');
    await expect
      .poll(() => warnings.some((w) => w.startsWith('view: the desktop view failed to load')))
      .toBe(true);
    expect(await ready(page)).toBe(false);
    await sectionsInOrder(page);
    // Still usable: the switch works, and the page view is kept.
    await introSwitch(page).click();
    expect(await view(page)).toBe('page');
  });
});
