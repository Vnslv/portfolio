import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { privacy } from '../../src/content/privacy';

// PRIV-01 acceptance 1, 3 and 4: the privacy note in the Links window, in both views, by keyboard
// and without JavaScript, and what the site keeps on the device. Acceptance 2 (it matches what
// the live site sends) is a gate item. No saved view: the width picks it (SITE-01).
test.use({ storageState: { cookies: [], origins: [] } });

const THEMES = ['light', 'dark'] as const;
const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 800 };
const note = (page: Page) => page.locator('#links details');
const summary = (page: Page) => note(page).locator('summary');

async function open(page: Page, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await page.goto('/');
  if (size === desktop) {
    await expect(page.locator('html[data-desktop-ready]')).toHaveCount(1, { timeout: 10_000 });
    await expect.poll(() => page.locator('main > section[data-pop]').count()).toBe(0);
    await page
      .getByRole('navigation', { name: 'Desktop' })
      .getByRole('button', { name: 'Links', exact: true })
      .dblclick();
  }
  await expect(page.locator('#links')).toBeVisible();
}

test.describe('PRIV-01 privacy note', () => {
  for (const [name, size] of [
    ['page view at 390 px', phone],
    ['desktop view at 1280 px, in the Links window', desktop],
  ] as const) {
    test(`${name}: the note opens by keyboard and shows the wording`, async ({ page }) => {
      await open(page, size);
      await expect(summary(page)).toHaveText(privacy.summary);
      await summary(page).focus();
      await page.keyboard.press('Enter');
      await expect(note(page)).toHaveAttribute('open', '');
      for (const paragraph of privacy.paragraphs) await expect(note(page)).toContainText(paragraph);
      await page.keyboard.press('Enter');
      await expect(note(page)).not.toHaveAttribute('open', '');
    });
  }

  for (const theme of THEMES) {
    for (const size of [phone, desktop]) {
      test(`axe with the note open, ${theme}, ${size.width} px: no violations`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: theme });
        await open(page, size);
        await summary(page).click();
        await summary(page).scrollIntoViewIfNeeded();
        const result = await new AxeBuilder({ page }).include('#links').analyze();
        expect(result.violations).toEqual([]);
      });
    }
  }
});

test.describe('PRIV-01 without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the note opens and shows the wording', async ({ page }) => {
    await page.setViewportSize(phone);
    await page.goto('/');
    await summary(page).click();
    for (const paragraph of privacy.paragraphs) await expect(note(page)).toContainText(paragraph);
  });
});

test('PRIV-01 acceptance 3 and 4: the device keeps only what the note lists, and no cookies', async ({
  page,
  context,
}) => {
  await page.setViewportSize(phone);
  await page.goto('/');
  // Use each thing the note names: theme, sound, a secret, then the view.
  await page.locator('[data-theme-slot] button').click();
  // By its slot, as for the theme: its label names the state it switches to.
  await page.locator('[data-sound-slot] button').click();
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent('vonn:secret', { detail: 'terminal' })),
  );
  await page.getByRole('button', { name: 'Try the desktop' }).click();
  await expect(page.locator('html[data-view="desktop"]')).toHaveCount(1);
  await page.waitForLoadState('load');
  const kept = await page.evaluate(() => ({
    local: Object.keys(localStorage).sort(),
    session: Object.keys(sessionStorage).sort(),
  }));
  expect(kept.local).toEqual(['secrets', 'sound', 'theme', 'view']);
  expect(['confetti', 'opening']).toEqual(expect.arrayContaining(kept.session));
  expect(await context.cookies()).toEqual([]);
});
