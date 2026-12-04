import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { awards } from '../../src/content/awards';
import { awardsToShow } from '../../src/lib/awards';

// AWARD-04, MOTION-02 (trophy confetti) and PLAY-02 trigger 6, in the page view.
const shown = awardsToShow(awards);
const shelf = (page: Page) => page.locator('#awards [data-shelf]');
const trophies = (page: Page) => shelf(page).getByRole('button');
const confetti = (page: Page) => page.locator('#awards [data-confetti]');
const highlighted = (page: Page) => page.locator('#awards li[data-highlight]');
const tracker = (page: Page) => page.getByRole('button', { name: /^Secrets \d\/8$/ });

async function open(page: Page) {
  // The awards' own once-per-visit confetti has already played, so any confetti is a trophy's.
  await page.addInitScript(() => sessionStorage.setItem('confetti', '1'));
  await page.goto('/#awards');
  await expect(trophies(page).first()).toBeEnabled();
  await expect(tracker(page)).toBeVisible();
}

test.describe('AWARD-04 trophy shelf', () => {
  test('one trophy per award, a cup for a champion, each named by placement and hackathon', async ({
    page,
  }) => {
    await open(page);
    await expect(trophies(page)).toHaveCount(shown.length);
    for (const [i, award] of shown.entries()) {
      const trophy = trophies(page).nth(i);
      await expect(trophy).toHaveAccessibleName(`${award.placement} ${award.hackathon}`);
      await expect(trophy).toHaveAttribute(
        'data-trophy',
        award.placement === 'Champion' ? 'cup' : 'medal',
      );
      await expect(trophy).toHaveAttribute('aria-pressed', 'false');
    }
    // Every award fact shows before any click (AWARD-01).
    for (const award of shown) {
      await expect(page.locator('#awards')).toContainText(`${award.placement}, ${award.hackathon}`);
    }
    await expect(highlighted(page)).toHaveCount(0);
  });

  test('a click or Enter hops the trophy, plays confetti and highlights its award', async ({
    page,
  }) => {
    await open(page);
    await trophies(page).first().click();
    await expect(trophies(page).first()).toHaveAttribute('aria-pressed', 'true');
    await expect(trophies(page).first()).toHaveAttribute('data-hop', '');
    await expect(confetti(page)).toHaveCount(1);
    await expect(highlighted(page)).toHaveCount(1);
    await expect(highlighted(page)).toContainText(shown[0].hackathon);
    // The burst and the hop end by themselves.
    await expect(confetti(page)).toHaveCount(0);
    await expect(trophies(page).first()).not.toHaveAttribute('data-hop', '');

    await trophies(page).nth(1).focus();
    await page.keyboard.press('Enter');
    await expect(trophies(page).nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(trophies(page).first()).toHaveAttribute('aria-pressed', 'false');
    await expect(highlighted(page)).toHaveCount(1);
    await expect(highlighted(page)).toContainText(shown[1].hackathon);
  });

  test('PLAY-02: clicking every trophy finds Trophy hunter, once', async ({ page }) => {
    await open(page);
    for (let i = 0; i < shown.length - 1; i += 1) await trophies(page).nth(i).click();
    await trophies(page).first().click();
    await expect(tracker(page)).toHaveText('Secrets 0/8');
    await trophies(page).last().click();
    await expect(tracker(page)).toHaveText('Secrets 1/8');
    await expect(page.locator('[data-secret-toast]')).toContainText('Trophy hunter');
    await trophies(page).first().click();
    await expect(tracker(page)).toHaveText('Secrets 1/8');
  });

  test('NFR-08: with reduced motion, no hop and no confetti; the highlight still shows', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await trophies(page).first().click();
    await expect(highlighted(page)).toHaveCount(1);
    await expect(trophies(page).first()).toHaveAttribute('aria-pressed', 'true');
    await expect(confetti(page)).toHaveCount(0);
    expect(
      await trophies(page)
        .first()
        .locator('svg')
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe('none');
  });

  test('at 320 px the shelf fits without sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await open(page);
    const box = (await shelf(page).boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    for (const trophy of await trophies(page).all()) {
      expect((await trophy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });

  test('NFR-04: no axe violations with an award highlighted, in both themes', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await open(page);
      await trophies(page).first().click();
      await expect(highlighted(page)).toHaveCount(1);
      expect((await new AxeBuilder({ page }).include('#awards').analyze()).violations).toEqual([]);
    }
  });
});
