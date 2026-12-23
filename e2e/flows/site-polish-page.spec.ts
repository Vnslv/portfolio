import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { profile } from '../../src/content/profile';

// SITE-02, AWARD-04 and PLAY-02 in the page view, as the owner approved in polish round 1
// (2026-12-23): a description for search and link previews built only from the intro and about
// text, trophy captions that never split a word, a compact secrets tracker on a phone, and the
// photo beside the name. The page view is the saved view here (playwright.config.ts).

const description = `${profile.name}: ${profile.intro.toLowerCase()}. ${profile.about}`;
const tracker = (page: Page) => page.getByRole('button', { name: /^Secrets \d\/8$/ });

// Each word of the trophy captions that the browser drew on more than one line.
async function splitWords(page: Page) {
  return page.locator('#awards button[aria-pressed]').evaluateAll((buttons) => {
    const split: string[] = [];
    for (const button of buttons) {
      const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        for (const m of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
          if (lines.size > 1) split.push(m[0]);
        }
      }
    }
    return split;
  });
}

test.describe('SITE-02, AWARD-04, PLAY-02 page polish', () => {
  test('search and link previews describe the owner in their own words', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      description,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      profile.name,
    );
  });

  for (const width of [320, 390]) {
    test(`at ${width} px no trophy caption splits a word`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      await expect(page.locator('#awards button[aria-pressed]')).toHaveCount(3);
      expect(await splitWords(page)).toEqual([]);
    });
  }

  test('on a phone the tracker is a small trophy and count, named in full', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    await expect(tracker(page)).toBeVisible();
    await expect(tracker(page)).toHaveAccessibleName('Secrets 0/8');
    // The word is there for screen readers but takes no room: only the trophy and count show.
    const word = await tracker(page).evaluate((el) => {
      const node = [...el.querySelectorAll('span')].find((s) => s.textContent?.includes('Secrets'));
      return node ? node.getBoundingClientRect().width : -1;
    });
    expect(word).toBeGreaterThanOrEqual(0);
    expect(word).toBeLessThanOrEqual(1);
    const box = (await tracker(page).boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(100);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await tracker(page).click();
    await expect(page.locator('#secrets-list')).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('from 640 px the photo starts level with the name', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const photo = (await page.locator('#welcome img').boundingBox())!;
    const name = (await page.locator('#welcome h1').boundingBox())!;
    expect(Math.abs(photo.y - name.y)).toBeLessThanOrEqual(16);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the description is in the page and no tracker shows', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        description,
      );
      await expect(tracker(page)).toHaveCount(0);
      expect(await splitWords(page)).toEqual([]);
    });
  });
});
