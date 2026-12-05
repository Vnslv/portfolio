import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// PLAY-03: off on the first visit, a taskbar toggle, remembered on the device, no audio files.
// NFR-09 is checked in T10; NFR-04 here for the new control.
const BLOCKED =
  'warning: sound: device storage is blocked, so the choice lasts for this page view only';
const NOT_SAVED = 'warning: sound: could not save the choice, so it lasts for this page view only';
const CHIME_NOTES = 4;

// The toggle's name says the state it switches to, as the theme toggle's does (owner, plan 02
// review): 'Sound on' while off, 'Sound off' while on, with no pressed state to contradict it. Its
// visible text stays 'Sound', which the name contains (WCAG 2.5.3), so the phone taskbar fits.
const sound = (page: Page) => page.getByRole('button', { name: /^Sound (on|off)$/ });
const theme = (page: Page) => page.getByRole('button', { name: /^(Dark|Light) theme$/ });

// Counts the notes the page asks the browser to play, without changing what it does.
async function countNotes(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __notes: number };
    w.__notes = 0;
    // createOscillator is defined on BaseAudioContext, which AudioContext extends.
    const original = Object.getOwnPropertyDescriptor(
      BaseAudioContext.prototype,
      'createOscillator',
    )!.value as (this: BaseAudioContext) => OscillatorNode;
    BaseAudioContext.prototype.createOscillator = function (this: BaseAudioContext) {
      w.__notes += 1;
      return original.call(this);
    };
  });
}
const notes = (page: Page) =>
  page.evaluate(() => (window as unknown as { __notes: number }).__notes);

test.describe('PLAY-03 sound', () => {
  test('off on the first visit; at every width it sits in the taskbar, left of the theme toggle', async ({
    page,
  }) => {
    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      await expect(sound(page)).toHaveAccessibleName('Sound on');
      const bar = page.getByRole('navigation', { name: 'Taskbar' });
      await expect(bar.getByRole('button', { name: 'Sound on', exact: true })).toBeVisible();
      await expect(sound(page)).not.toHaveAttribute('aria-pressed');
      await expect(sound(page)).toHaveText('Sound');
      const s = await sound(page).boundingBox();
      const t = await theme(page).boundingBox();
      const b = await bar.boundingBox();
      expect(s!.height).toBeGreaterThanOrEqual(44);
      expect(s!.x + s!.width).toBeLessThanOrEqual(t!.x);
      // The theme toggle stays last, at the bar's right (THEME-01 flow).
      expect(b!.x + b!.width - (t!.x + t!.width)).toBeCloseTo(4, 0);
      // Nothing in the bar spills past its edge.
      expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
  });

  test('the keyboard switches it, turning it on plays the chime, and the choice survives a reload', async ({
    page,
  }) => {
    await countNotes(page);
    await page.goto('/');
    await expect(sound(page)).toHaveAccessibleName('Sound on');
    expect(await notes(page)).toBe(0);

    await sound(page).focus();
    await page.keyboard.press('Enter');
    await expect(sound(page)).toHaveAccessibleName('Sound off');
    expect(await notes(page)).toBe(CHIME_NOTES);

    await page.reload();
    await expect(sound(page)).toHaveAccessibleName('Sound off');

    await sound(page).focus();
    await page.keyboard.press('Space');
    await expect(sound(page)).toHaveAccessibleName('Sound on');
    // Turning it off plays nothing.
    expect(await notes(page)).toBe(0);
    await page.reload();
    await expect(sound(page)).toHaveAccessibleName('Sound on');
  });

  test('the site has no audio files and no audio elements', async ({ page }) => {
    const media: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'media' || /\.(mp3|wav|ogg|m4a|aac|flac|webm)(\?|$)/i.test(r.url()))
        media.push(r.url());
    });
    await page.goto('/');
    await sound(page).click();
    await expect(sound(page)).toHaveAccessibleName('Sound off');
    await expect(page.locator('audio')).toHaveCount(0);
    expect(media).toEqual([]);
  });

  test('with storage blocked: still switches for this page view, and says so', async ({ page }) => {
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
    // With storage blocked the saved page view cannot be read, so 1280 px opens the desktop view
    // (SITE-01), whose own taskbar takes over once ready (SITE-04): wait for it before clicking.
    const ready = page.locator('html[data-desktop-ready]');
    await expect(ready).toHaveCount(1, { timeout: 10_000 });
    await expect(sound(page)).toHaveAccessibleName('Sound on');
    await sound(page).click();
    await expect(sound(page)).toHaveAccessibleName('Sound off');
    expect(warnings.filter((w) => w.includes('sound:'))).toEqual([BLOCKED, NOT_SAVED]);
    await page.reload();
    await expect(ready).toHaveCount(1, { timeout: 10_000 });
    await expect(sound(page)).toHaveAccessibleName('Sound on');
  });

  test('NFR-04: no axe violations with sound off and on, in both themes', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      await expect(sound(page)).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await sound(page).click();
      await expect(sound(page)).toHaveAccessibleName('Sound off');
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await sound(page).click();
    }
  });
});
