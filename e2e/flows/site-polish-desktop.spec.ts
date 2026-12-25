import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// SITE-04 and PLAY-02 in the desktop view, as the owner approved in polish round 1 (2026-12-23):
// the opening pair centred on a wide screen, icon labels and the copyright line on a plate that
// reads over a white cloud (NFR-04 contrast), and one secrets counter, the tray's.
// No saved view: 900 px or wider opens the desktop view (SITE-01).
test.use({ storageState: { cookies: [], origins: [] } });

const win = (page: Page, id: string) => page.locator(`main > section#${id}`);
const bar = (page: Page) => page.getByRole('navigation', { name: 'Taskbar' });
const tray = (page: Page) => bar(page).locator('[data-tray-count]');

async function openDesktop(page: Page, width = 1280, height = 800) {
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await expect(page.locator('html[data-desktop-ready]')).toHaveCount(1, { timeout: 10_000 });
  await expect(win(page, 'awards')).toBeVisible();
  await expect.poll(() => page.locator('main > section[data-pop]').count()).toBe(0);
}

// The contrast of white text on an element's background laid over white, the worst case: a
// cloud. The background is read as the browser computes it, rgb(), rgba() or color(srgb).
async function contrastOverWhite(page: Page, selector: string) {
  return page.locator(selector).evaluateAll((els) =>
    els.map((el) => {
      const bg = getComputedStyle(el).backgroundColor;
      const n = (bg.match(/[\d.]+/g) ?? []).map(Number);
      const srgb = bg.startsWith('color(');
      const [r, g, b] = srgb ? n.slice(0, 3) : n.slice(0, 3).map((v) => v / 255);
      const a = n[3] ?? 1;
      const lin = (c: number) => {
        const v = c * a + (1 - a);
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      const l = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      return Math.round((1.05 / (l + 0.05)) * 100) / 100;
    }),
  );
}

test.describe('SITE-04, PLAY-02 desktop polish', () => {
  for (const width of [1920, 2560]) {
    test(`at ${width} px Intro.exe and Awards open centred on the desk`, async ({ page }) => {
      await openDesktop(page, width, 1080);
      const w = (await win(page, 'welcome').boundingBox())!;
      const a = (await win(page, 'awards').boundingBox())!;
      expect(Math.abs((w.x + a.x + a.width) / 2 - width / 2)).toBeLessThanOrEqual(2);
      await expect(win(page, 'welcome')).toHaveAttribute('data-front', '');
    });
  }

  // Owner, 2026-12-25 (plan 03 Round 10): below 1208 px both opening windows narrow, so Awards
  // still overlaps only Intro.exe's edge, and an award's text keeps at least 10rem beside its photo
  // so its words never break.
  for (const width of [900, 1024]) {
    test(`at ${width} px Awards overlaps only Intro.exe's edge and its text has room`, async ({
      page,
    }) => {
      await openDesktop(page, width, 760);
      const w = (await win(page, 'welcome').boundingBox())!;
      const a = (await win(page, 'awards').boundingBox())!;
      expect(w.x + w.width - a.x).toBeLessThanOrEqual(40);
      expect(a.x + a.width).toBeLessThanOrEqual(width);
      const text = await win(page, 'awards')
        .locator('li h3')
        .first()
        .evaluate((el) => el.parentElement!.getBoundingClientRect().width);
      expect(text).toBeGreaterThanOrEqual(160);
      await expect(win(page, 'welcome')).toHaveAttribute('data-front', '');
    });
  }

  for (const scheme of ['light', 'dark'] as const) {
    test(`${scheme}: icon labels and the copyright line keep AA contrast over a cloud`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await openDesktop(page);
      const labels = await contrastOverWhite(page, '[data-desk-icon] > span');
      expect(labels).toHaveLength(8);
      for (const ratio of labels) expect(ratio).toBeGreaterThanOrEqual(4.5);
      const [footer] = await contrastOverWhite(page, 'footer');
      expect(footer).toBeGreaterThanOrEqual(4.5);
      // The copyright line is a label, not a bevelled box.
      const edge = await page
        .locator('footer')
        .evaluate((el) => getComputedStyle(el).borderTopWidth);
      expect(edge).toBe('0px');
    });
  }

  test('one secrets counter: the tray opens the list, Escape closes it and returns focus', async ({
    page,
  }) => {
    await openDesktop(page);

    await test.step('only the tray counts the secrets', async () => {
      await expect(page.getByRole('button', { name: /^Secrets \d\/8$/ })).toHaveCount(1);
      await expect(tray(page)).toHaveAccessibleName('Secrets 0/8');
      await expect(tray(page)).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('the tray opens the list just above the bar', async () => {
      await tray(page).click();
      await expect(tray(page)).toHaveAttribute('aria-expanded', 'true');
      const list = page.locator('#secrets-list');
      await expect(list).toBeVisible();
      const box = (await list.boundingBox())!;
      const barBox = (await bar(page).boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(barBox.y);
      expect(barBox.y - (box.y + box.height)).toBeLessThanOrEqual(12);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });

    await test.step('Escape closes it and focus goes back to the tray', async () => {
      await page.locator('#secrets-list').getByRole('button').first().focus();
      await page.keyboard.press('Escape');
      await expect(page.locator('#secrets-list')).toHaveCount(0);
      await expect(tray(page)).toBeFocused();
      await expect(tray(page)).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('a second press of the tray closes the list too', async () => {
      await tray(page).click();
      await expect(page.locator('#secrets-list')).toBeVisible();
      await tray(page).click();
      await expect(page.locator('#secrets-list')).toHaveCount(0);
    });
  });

  // NFR-04 acceptance 2: a keyboard pass reaches and operates the list from the tray, with real
  // key presses only: after it starts on the tray, the test never moves focus itself.
  test('keyboard only: the tray opens the list, Tab reaches Reset, Escape closes it', async ({
    page,
  }) => {
    await openDesktop(page);
    const list = page.locator('#secrets-list');
    const reset = list.getByRole('button', { name: 'Reset secrets' });

    await test.step('Enter on the tray opens the list and focus goes into it', async () => {
      await tray(page).focus();
      await page.keyboard.press('Enter');
      await expect(list).toBeVisible();
      await expect(list).toBeFocused();
    });

    await test.step('the next Tab reaches Reset', async () => {
      await page.keyboard.press('Tab');
      await expect(reset).toBeFocused();
    });

    await test.step('Escape closes the list and focus goes back to the tray', async () => {
      await page.keyboard.press('Escape');
      await expect(list).toHaveCount(0);
      await expect(tray(page)).toBeFocused();
      await expect(tray(page)).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('Tab past Reset goes on to the next tray control, Sound', async () => {
      await page.keyboard.press('Enter');
      await expect(list).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(reset).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(list).toBeVisible();
      await expect(bar(page).getByRole('button', { name: /^Sound/ })).toBeFocused();
    });

    await test.step('Shift+Tab back into the list, then out of it to the tray', async () => {
      await page.keyboard.press('Shift+Tab');
      await expect(reset).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(tray(page)).toBeFocused();
      await expect(list).toBeVisible();
    });

    await test.step('Escape on the tray itself closes the list', async () => {
      await page.keyboard.press('Escape');
      await expect(list).toHaveCount(0);
      await expect(tray(page)).toHaveAttribute('aria-expanded', 'false');
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  });
});
