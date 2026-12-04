import { test, expect, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { profile } from '../../src/content/profile';

// PLAY-02 acceptance 2 to 6 in the page view. The triggers (acceptance 1) come in T03, T04, T05
// and T09; until then a secret is found through the event they will dispatch.
const BLOCKED =
  'warning: secrets: device storage is blocked, so found secrets last for this page load only';
const FANFARE_NOTES = 6;
const ALL = ['terminal', 'sudo', 'clouds', 'photo', 'name', 'trophies', 'recycle', 'tidy'];

const tracker = (page: Page) => page.getByRole('button', { name: /^Secrets \d\/8$/ });
const list = (page: Page) => page.getByRole('region', { name: 'Secrets' });
// The secrets' live region (role status); the Tools board has its own.
const toast = (page: Page) => page.locator('[data-secret-toast]').filter({ hasText: /\S/ });

const find = (page: Page, id: string) =>
  page.evaluate((detail) => window.dispatchEvent(new CustomEvent('vonn:secret', { detail })), id);

// The text each item shows on screen: without the screen-reader-only words, and with only the
// name that the current theme shows.
const shown = (items: Locator) =>
  items.evaluateAll((els) =>
    els.map((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let text = '';
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const parent = n.parentElement;
        if (parent?.closest('[data-sr]') || !parent?.checkVisibility()) continue;
        text += n.textContent;
      }
      return text.replace(/\s+/g, ' ').trim();
    }),
  );
const found = (page: Page) => list(page).getByRole('listitem').filter({ hasText: '✓' });

async function ready(page: Page) {
  await expect(tracker(page)).toBeVisible();
}

// Counts each time the toast's announcement changes to new text.
async function countAnnouncements(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __said: string[] };
    w.__said = [];
    const region = document.querySelector('[data-secret-toast]');
    if (!region) throw new Error('no toast region');
    new MutationObserver(() => {
      const text = region.textContent?.trim() ?? '';
      if (text && text !== w.__said.at(-1)) w.__said.push(text);
    }).observe(region, { childList: true, subtree: true, characterData: true });
  });
}
const announced = (page: Page) =>
  page.evaluate(() => (window as unknown as { __said: string[] }).__said);

async function seed(page: Page, ids: string[]) {
  await page.addInitScript((value) => localStorage.setItem('secrets', value), JSON.stringify(ids));
}

test.describe('PLAY-02 secrets, page view', () => {
  test('empty: none found, the tracker reads 0/8 and every secret is hidden, two as desktop hints', async ({
    page,
  }) => {
    await page.goto('/');
    await ready(page);
    await expect(tracker(page)).toHaveText('Secrets 0/8');
    await expect(tracker(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(toast(page)).toHaveCount(0);
    await tracker(page).click();
    await expect(tracker(page)).toHaveAttribute('aria-expanded', 'true');
    const items = list(page).getByRole('listitem');
    await expect(items).toHaveCount(8);
    expect(await shown(items)).toEqual([
      '???',
      '???',
      '???',
      '???',
      '???',
      '???',
      '??? · hidden in the desktop view',
      '??? · hidden in the desktop view',
    ]);
    // Screen readers hear "Hidden secret" for each (owner wording, 2026-12-04).
    await expect(list(page).locator('[data-sr]')).toHaveText(Array(8).fill('Hidden secret'));
  });

  test('finding one shows the toast once, announced once, and the list names it', async ({
    page,
  }) => {
    await page.goto('/');
    await ready(page);
    await countAnnouncements(page);
    await find(page, 'terminal');
    await expect(toast(page)).toContainText('Achievement unlocked');
    await expect(toast(page)).toContainText('Hacker voice');
    await expect(toast(page)).toContainText('1/8');
    await expect(tracker(page)).toHaveText('Secrets 1/8');
    // Finding it again changes nothing and says nothing.
    await find(page, 'terminal');
    await expect(tracker(page)).toHaveText('Secrets 1/8');
    expect(await announced(page)).toHaveLength(1);
    // The toast goes by itself.
    await expect(toast(page)).toHaveCount(0, { timeout: 8000 });
    await tracker(page).click();
    const items = list(page).getByRole('listitem');
    expect((await shown(items))[0]).toBe('✓ Hacker voice');
    await expect(items.filter({ hasText: '???' })).toHaveCount(7);
  });

  test('found secrets survive a reload, and Reset secrets clears them', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await find(page, 'photo');
    await find(page, 'sudo');
    await page.reload();
    await ready(page);
    await expect(tracker(page)).toHaveText('Secrets 2/8');
    await tracker(page).click();
    expect(await shown(found(page))).toEqual(['✓ sudo hire vonn', '✓ 8-bit mode']);
    await list(page).getByRole('button', { name: 'Reset secrets' }).click();
    await expect(tracker(page)).toHaveText('Secrets 0/8');
    await expect(found(page)).toHaveCount(0);
    await page.reload();
    await ready(page);
    await expect(tracker(page)).toHaveText('Secrets 0/8');
    expect(await page.evaluate(() => localStorage.getItem('secrets'))).toBeNull();
  });

  test('by night the cloud secret is the Star popper; by day the Cloud popper', async ({
    page,
  }) => {
    await seed(page, ['clouds']);
    for (const [scheme, name] of [
      ['dark', 'Star popper'],
      ['light', 'Cloud popper'],
    ] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      await ready(page);
      await tracker(page).click();
      await expect(found(page)).toHaveCount(1);
      expect(await shown(found(page))).toEqual([`✓ ${name}`]);
    }
  });

  test('finding all eight shows the final message with the CV download, until closed', async ({
    page,
  }) => {
    await seed(page, ALL.slice(0, 7));
    await page.goto('/');
    await ready(page);
    await expect(tracker(page)).toHaveText('Secrets 7/8');
    await find(page, 'tidy');
    await expect(toast(page)).toContainText('All 8 secrets found! Thanks for exploring.');
    const cv = toast(page).getByRole('link', { name: 'Download my CV' });
    await expect(cv).toHaveAttribute('href', profile.cvUrl!);
    await page.waitForTimeout(6000);
    await expect(toast(page)).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(toast(page)).toHaveCount(0);
    // The list keeps the final message and the download.
    await tracker(page).click();
    await expect(list(page)).toContainText('All 8 secrets found! Thanks for exploring.');
    await expect(list(page).getByRole('link', { name: 'Download my CV' })).toHaveAttribute(
      'href',
      profile.cvUrl!,
    );
  });

  test('no content is reachable only through a secret', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    for (const id of ['welcome', 'awards', 'work', 'tools', 'links']) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    const pageLinks = await page
      .locator('main a[href], footer a[href]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(pageLinks).toContain(profile.cvUrl);
    // Everything the secrets offer once all are found is already on the page.
    await page.evaluate((ids) => localStorage.setItem('secrets', JSON.stringify(ids)), ALL);
    await page.reload();
    await ready(page);
    await tracker(page).click();
    const secretLinks = await list(page)
      .locator('a[href]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(secretLinks.length).toBeGreaterThan(0);
    for (const href of secretLinks) expect(pageLinks).toContain(href);
  });

  test('with sound on, a new secret plays the fanfare; with sound off, nothing', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __notes: number };
      w.__notes = 0;
      const original = Object.getOwnPropertyDescriptor(
        BaseAudioContext.prototype,
        'createOscillator',
      )!.value as (this: BaseAudioContext) => OscillatorNode;
      BaseAudioContext.prototype.createOscillator = function (this: BaseAudioContext) {
        w.__notes += 1;
        return original.call(this);
      };
    });
    const notes = () => page.evaluate(() => (window as unknown as { __notes: number }).__notes);
    await page.goto('/');
    await ready(page);
    await find(page, 'name');
    await expect(toast(page)).toContainText('Name dropper');
    expect(await notes()).toBe(0);
    await page.evaluate(() => localStorage.setItem('sound', 'on'));
    await page.reload();
    await ready(page);
    await find(page, 'trophies');
    await expect(toast(page)).toContainText('Trophy hunter');
    expect(await notes()).toBe(FANFARE_NOTES);
  });

  test('error: with storage blocked it counts for this page load only, and warns once', async ({
    page,
  }) => {
    const warnings: string[] = [];
    page.on('console', (m) => warnings.push(`${m.type()}: ${m.text()}`));
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('blocked');
        },
      }),
    );
    await page.goto('/');
    await ready(page);
    await find(page, 'terminal');
    await find(page, 'photo');
    await expect(tracker(page)).toHaveText('Secrets 2/8');
    expect(warnings.filter((w) => w.includes('secrets:'))).toEqual([BLOCKED]);
    await page.reload();
    await ready(page);
    await expect(tracker(page)).toHaveText('Secrets 0/8');
  });

  test('keyboard: Enter opens the list, Escape closes it and returns focus', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await tracker(page).focus();
    await page.keyboard.press('Enter');
    await expect(list(page)).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(list(page).getByRole('button', { name: 'Reset secrets' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(list(page)).toBeHidden();
    await expect(tracker(page)).toBeFocused();
  });

  test('the tracker sits bottom right, above the taskbar, at least 44 px high', async ({
    page,
  }) => {
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('/');
      await ready(page);
      const t = (await tracker(page).boundingBox())!;
      const bar = (await page.getByRole('navigation', { name: 'Taskbar' }).boundingBox())!;
      expect(t.height).toBeGreaterThanOrEqual(44);
      expect(t.y + t.height).toBeLessThanOrEqual(bar.y);
      expect(width - (t.x + t.width)).toBeLessThanOrEqual(24);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    }
  });

  test('NFR-04: no axe violations with the list open and the toast shown, in both themes', async ({
    page,
  }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      await ready(page);
      await find(page, 'sudo');
      await expect(toast(page)).toBeVisible();
      await tracker(page).click();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.evaluate(() => localStorage.clear());
    }
  });

  test('NFR-08: with reduced motion the toast appears without sliding', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await ready(page);
    await find(page, 'clouds');
    await expect(toast(page)).toBeVisible();
    expect(
      await page
        .locator('[data-secret-toast] > *')
        .first()
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe('none');
  });
});
