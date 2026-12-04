import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const THEMES = ['light', 'dark'] as const;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const CONTROLS = 'a[href], button, input, select, summary';

async function open(page: Page, width: number, theme: (typeof THEMES)[number]) {
  await page.emulateMedia({ colorScheme: theme });
  await page.setViewportSize({ width, height: width < 700 ? 844 : 800 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

const firstProject = (page: Page) => page.locator('#work li[data-project] summary').first();

const axe = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations;

// Opens the first project and puts the page in one known scroll state. Content scrolled behind
// the fixed taskbar is a matter of scroll position, so it is fixed here, not excluded from axe;
// a focused control hidden by the bar is covered by the Taskbar scroll-padding-bottom tests.
// 'end' stops above the bar (the page's scroll-padding-bottom); 'center' left the next card's
// small award badge under the bar at some heights.
async function openProject(page: Page) {
  await firstProject(page).click();
  const panel = page.locator('#work details[open]');
  await expect(panel).toHaveCount(1);
  // The entrance motion must have ended (endless background loops are ignored).
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((a) => a.effect?.getTiming().iterations === Infinity || a.playState !== 'running'),
  );
  await panel.evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await page.evaluate(() => new Promise(requestAnimationFrame));
}

test.describe('NFR-04 acceptance 1, ticket Tests First 1: axe', () => {
  for (const theme of THEMES) {
    for (const width of [390, 1280]) {
      test(`axe: no violations, ${theme}, ${width} px, project closed`, async ({ page }) => {
        await open(page, width, theme);
        expect(await axe(page)).toEqual([]);
      });
    }
    // 1280 px at the heights where the open panel sat under the taskbar on CI.
    for (const [width, height] of [
      [390, 844],
      [1280, 700],
      [1280, 720],
      [1280, 760],
      [1280, 800],
    ] as const) {
      test(`axe: no violations, ${theme}, ${width}x${height} px, project open`, async ({
        page,
      }) => {
        await open(page, width, theme);
        await page.setViewportSize({ width, height });
        await openProject(page);
        expect(await axe(page)).toEqual([]);
      });
    }
  }
});

test.describe('NFR-04 (supports the manual acceptance 2), ticket Tests First 2: Tab order', () => {
  for (const width of [390, 1280]) {
    test(`Tab reaches every visible control at ${width} px`, async ({ page }) => {
      await open(page, width, 'light');
      // Mark every visible control. Tools tiles (roving tabindex, only inside #tools) and the unchecked radios of
      // the role filter (native arrow-key group) are one Tab stop each; other tests cover the rest.
      await expect(page.locator('#tools button').first()).toBeVisible();
      const total = await page.evaluate((sel) => {
        let n = 0;
        for (const el of document.querySelectorAll<HTMLElement>(sel)) {
          const skip =
            (el.getAttribute('tabindex') === '-1' && el.closest('#tools') !== null) ||
            (el instanceof HTMLInputElement && el.type === 'radio' && !el.checked);
          if (!skip && el.checkVisibility({ visibilityProperty: true })) el.dataset.q = String(n++);
        }
        return n;
      }, CONTROLS);
      expect(total).toBeGreaterThan(5);
      const reached = new Set<string>();
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      for (let i = 0; i < total + 40; i++) {
        await page.keyboard.press('Tab');
        const q = await page.evaluate(() => (document.activeElement as HTMLElement).dataset?.q);
        if (q !== undefined) reached.add(q);
      }
      const missed = Array.from({ length: total }, (_, i) => String(i)).filter(
        (q) => !reached.has(q),
      );
      expect(missed).toEqual([]);
    });
  }
});

test.describe('NFR-04, ticket Tests First 3: no sideways scroll', () => {
  for (const theme of THEMES) {
    for (const width of [320, 390, 768, 1280]) {
      test(`no horizontal scroll, ${theme}, ${width} px, project closed and open`, async ({
        page,
      }) => {
        await open(page, width, theme);
        const overflow = () =>
          page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
        expect(await overflow()).toBeLessThanOrEqual(0);
        await firstProject(page).click();
        expect(await overflow()).toBeLessThanOrEqual(0);
      });
    }
  }
});

test.describe('NFR-04, ticket Tests First 2: Tools arrow keys', () => {
  test('arrow keys reach every Tools tile, with one Tab stop', async ({ page }) => {
    await open(page, 1280, 'light');
    const tiles = page.locator('#tools button');
    await expect(tiles.first()).toBeVisible();
    const count = await tiles.count();
    expect(count).toBeGreaterThan(1);
    await expect(page.locator('#tools button[tabindex="0"]')).toHaveCount(1);
    await page.locator('#tools button[tabindex="0"]').focus();
    await page.keyboard.press('Home');
    const seen = new Set<number>();
    for (let i = 0; i < count; i++) {
      seen.add(
        await tiles.evaluateAll((els) => els.findIndex((el) => el === document.activeElement)),
      );
      await page.keyboard.press('ArrowRight');
    }
    expect(seen.size).toBe(count);
  });
});

test.describe('NFR-04, ticket Tests First 2: role filter arrow keys', () => {
  test('arrow keys move through the role-filter radios', async ({ page }) => {
    await open(page, 1280, 'light');
    const radios = page.locator('#work input[type="radio"]');
    const count = await radios.count();
    expect(count).toBeGreaterThan(1);
    // Script enables the filter; until then the radios are disabled and cannot take focus.
    await expect(radios.first()).toBeEnabled();
    await page.locator('#work input[type="radio"]:checked').focus();
    await page.keyboard.press('Home');
    for (let i = 0; i < count - 1; i++) {
      await expect(radios.nth(i)).toBeFocused();
      await expect(radios.nth(i)).toBeChecked();
      await page.keyboard.press('ArrowRight');
    }
    await expect(radios.nth(count - 1)).toBeFocused();
    await expect(radios.nth(count - 1)).toBeChecked();
  });
});
