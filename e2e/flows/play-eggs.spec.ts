import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { profile } from '../../src/content/profile';

// PLAY-04 (sky, photo, "vonn"), MOTION-02 (poppable sky, confetti) and PLAY-02 triggers 3 to 5,
// in the page view.
const tracker = (page: Page) => page.getByRole('button', { name: /^Secrets \d\/8$/ });
const toast = (page: Page) => page.locator('[data-secret-toast]');
const pieces = (page: Page) => page.locator('[data-sky-piece]');
const photo = (page: Page) => page.locator('#welcome figure');
const screenConfetti = (page: Page) => page.locator('[data-screen-confetti] [data-confetti]');

async function open(page: Page, width = 1280) {
  await page.setViewportSize({ width, height: 800 });
  // The awards' once-per-visit confetti has played, so any confetti here is an egg's.
  await page.addInitScript(() => sessionStorage.setItem('confetti', '1'));
  await page.goto('/');
  await expect(tracker(page)).toBeVisible();
  await expect(pieces(page).first()).toBeAttached();
}

// The pieces that show in the sky beside the page column at 1280 px: a click there reaches no
// text and no control. Returns the click point of each, in the order found.
async function reachable(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-sky-piece]:not([data-popped])')]
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, el };
      })
      .filter(({ x, y }) => x > 0 && y > 0 && x < innerWidth && y < innerHeight - 70)
      .filter(({ x, y }) => {
        const top = document.elementFromPoint(x, y);
        return !top?.closest('section, footer, nav, a, button, input, [data-terminal]');
      })
      .map(({ x, y }) => ({ x, y })),
  );
}

async function pop(page: Page, count: number) {
  for (let i = 0; i < count; i += 1) {
    const [spot] = await reachable(page);
    if (!spot) throw new Error('no sky piece to pop');
    await page.mouse.click(spot.x, spot.y);
  }
}

test.describe('PLAY-04 easter eggs, page view', () => {
  test('the sky pieces are decorative and never over text or controls', async ({ page }) => {
    await open(page);
    await expect(page.locator('[data-sky]')).toHaveAttribute('aria-hidden', 'true');
    // A piece that lies where a window, the footer or the taskbar is stays behind it: a click
    // there reaches the page, never the piece.
    const over = await page.evaluate(() => {
      const blocks = [...document.querySelectorAll('main section, footer, nav')].map((b) =>
        b.getBoundingClientRect(),
      );
      return [...document.querySelectorAll<HTMLElement>('[data-sky-piece]')].filter((el) => {
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const under = blocks.some(
          (b) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom,
        );
        return under && document.elementFromPoint(x, y) === el;
      }).length;
    });
    expect(over).toBe(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('popping 3 sky pieces finds Cloud popper, and they come back', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page);
    const before = await pieces(page).count();
    await pop(page, 1);
    await expect(page.locator('[data-sky-piece][data-popped]')).toHaveCount(1);
    await expect(tracker(page)).toHaveText('Secrets 0/8');
    await pop(page, 2);
    await expect(tracker(page)).toHaveText('Secrets 1/8');
    await expect(toast(page)).toContainText('Cloud popper');
    await expect(page.locator('[data-sky-piece][data-popped]')).toHaveCount(0, { timeout: 8000 });
    await expect(pieces(page)).toHaveCount(before);
  });

  test('by night the pieces are stars and the secret is Star popper', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page);
    await pop(page, 3);
    await expect(toast(page)).toContainText('Star popper');
  });

  test('3 clicks on the photo toggle the 8-bit look with sunglasses and find 8-bit mode', async ({
    page,
  }) => {
    await open(page, 390);
    const img = photo(page).getByRole('img');
    await expect(img).toHaveAttribute('alt', profile.photo!.alt);
    await photo(page).click();
    await photo(page).click();
    await expect(photo(page)).not.toHaveAttribute('data-8bit', '');
    await photo(page).click();
    await expect(photo(page)).toHaveAttribute('data-8bit', '');
    await expect(photo(page).locator('[data-sunglasses]')).toBeVisible();
    await expect(img).toHaveAttribute('alt', profile.photo!.alt);
    await expect(tracker(page)).toHaveText('Secrets 1/8');
    await expect(toast(page)).toContainText('8-bit mode');
    // Three more clicks put the photo back.
    for (let i = 0; i < 3; i += 1) await photo(page).click();
    await expect(photo(page)).not.toHaveAttribute('data-8bit', '');
    await expect(photo(page).locator('[data-sunglasses]')).toHaveCount(0);
    await expect(tracker(page)).toHaveText('Secrets 1/8');
  });

  test('typing "vonn" on the page plays confetti and finds Name dropper; in the terminal it does not', async ({
    page,
  }) => {
    await open(page);
    const terminal = page.getByRole('textbox', { name: 'Terminal' });
    await terminal.click();
    await page.keyboard.type('vonn');
    await expect(screenConfetti(page)).toHaveCount(0);
    await expect(tracker(page)).toHaveText('Secrets 0/8');
    await terminal.blur();
    await page.locator('h1').click();
    await page.keyboard.type('xvonn');
    await expect(screenConfetti(page)).toHaveCount(1);
    await expect(toast(page)).toContainText('Name dropper');
    await expect(tracker(page)).toHaveText('Secrets 1/8');
    await expect(screenConfetti(page)).toHaveCount(0);
  });

  test('sudo hire vonn plays confetti too (PLAY-01, MOTION-02)', async ({ page }) => {
    await open(page);
    const terminal = page.getByRole('textbox', { name: 'Terminal' });
    await terminal.fill('sudo hire vonn');
    await terminal.press('Enter');
    await expect(screenConfetti(page)).toHaveCount(1);
  });

  test('NFR-08: with reduced motion the sky is still and no confetti plays, but every egg finds its secret', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
    await open(page);
    expect(
      await page.locator('[data-sky]').evaluate((el) => getComputedStyle(el).animationName),
    ).toBe('none');
    await pop(page, 3);
    await expect(tracker(page)).toHaveText('Secrets 1/8');
    for (let i = 0; i < 3; i += 1) await photo(page).click();
    await expect(tracker(page)).toHaveText('Secrets 2/8');
    expect(
      await photo(page)
        .locator('[data-sunglasses]')
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe('none');
    await page.locator('h1').click();
    await page.keyboard.type('vonn');
    await expect(tracker(page)).toHaveText('Secrets 3/8');
    await expect(page.locator('[data-confetti]')).toHaveCount(0);
  });
});
