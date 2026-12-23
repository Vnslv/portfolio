import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { awards } from '../../src/content/awards';
import { DESK_APPS, deskIcons, stickyNote } from '../../src/content/desktop';
import { sectionsFor } from '../../src/lib/awards';

// SITE-04 (icons, windows, sticky note, phone), MOTION-01 (the opening in the desktop view) and
// MOTION-03 (window movements at most 0.5 s), with NFR-04 (keyboard, focus, no drag needed).
// No saved view: 900 px or wider opens the desktop view (SITE-01).
test.use({ storageState: { cookies: [], origins: [] } });

const desktop = { width: 1280, height: 800 };
const ids: readonly string[] = sectionsFor(awards).map((s) => s.id);
const win = (page: Page, id: string) => page.locator(`main > section#${id}`);
const icon = (page: Page, label: string) =>
  page
    .getByRole('navigation', { name: 'Desktop' })
    .getByRole('button', { name: label, exact: true });
const control = (page: Page, id: string, name: 'Minimize' | 'Maximize' | 'Close') =>
  win(page, id)
    .locator('[data-win-controls]')
    .getByRole('button', { name: new RegExp(`^${name} `) });
// A window that has just opened pops into place for 0.3 s; it is measured once it is still.
const still = (page: Page) =>
  expect.poll(() => page.locator('main > section[data-pop]').count()).toBe(0);
const ready = (page: Page) =>
  expect(page.locator('html[data-desktop-ready]')).toHaveCount(1, { timeout: 10_000 });

// Every element matched whose middle and corners are covered by something outside Intro.exe.
async function uncovered(page: Page, selector: string) {
  return page.locator(selector).evaluateAll((els) =>
    els.flatMap((el) => {
      const r = el.getBoundingClientRect();
      const points = [
        [r.left + r.width / 2, r.top + r.height / 2],
        [r.left + 2, r.top + 2],
        [r.right - 2, r.top + 2],
        [r.left + 2, r.bottom - 2],
        [r.right - 2, r.bottom - 2],
      ];
      const hidden = points.some(
        ([x, y]) => !el.closest('section')?.contains(document.elementFromPoint(x, y)),
      );
      return hidden ? [el.textContent?.trim().slice(0, 30) ?? el.tagName] : [];
    }),
  );
}

// The desktop is ready and its opening is over: Awards has opened and stopped moving.
async function openDesktop(page: Page) {
  await page.setViewportSize(desktop);
  await page.goto('/');
  await ready(page);
  await expect(win(page, 'awards')).toBeVisible();
  await still(page);
}

test.describe('SITE-04 desktop windows', () => {
  test('on load Intro.exe is open and readable at once, Awards opens after it, all within 2 s', async ({
    page,
  }) => {
    await page.setViewportSize(desktop);
    // When the opening ends, measured in the page: Awards shown and no window still popping.
    await page.addInitScript(() => {
      const done = () => {
        const awards = document.querySelector('main > section#awards');
        if (awards && !awards.hasAttribute('hidden') && !document.querySelector('[data-pop]')) {
          (window as unknown as { openedAt?: number }).openedAt ??= performance.now();
        }
      };
      new MutationObserver(() => {
        if (document.documentElement.hasAttribute('data-desktop-ready')) done();
      }).observe(document, { subtree: true, attributes: true });
    });
    await page.goto('/');
    await ready(page);
    // At the moment the desktop applies, the intro is shown and nothing is moving on it.
    await expect(win(page, 'welcome')).toBeVisible();
    await expect(page.locator('#welcome h1')).toBeInViewport();
    expect(
      await win(page, 'welcome').evaluate((el) => el.getAnimations({ subtree: false }).length),
    ).toBe(0);
    await expect(win(page, 'awards')).toBeVisible();
    // The opening is over within 2 s of the site first showing (MOTION-01): from the first paint,
    // when the intro is already readable, to Awards in place.
    await still(page);
    const [painted, opened] = await page.evaluate(() => [
      performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? NaN,
      (window as unknown as { openedAt?: number }).openedAt ?? NaN,
    ]);
    expect(opened - painted).toBeLessThan(2000);
    // Awards is to the right of Intro and lower, overlapping its edge; Intro stays in front, so
    // the whole intro reads (SITE-04 acceptance 3; owner, polish round 1, 2026-12-23).
    const a = await win(page, 'awards').boundingBox();
    const w = await win(page, 'welcome').boundingBox();
    expect(a!.x).toBeGreaterThan(w!.x);
    expect(a!.y).toBeGreaterThan(w!.y);
    expect(a!.x).toBeLessThan(w!.x + w!.width);
    await expect(win(page, 'welcome')).toHaveAttribute('data-front', '');
    await expect(win(page, 'awards')).not.toHaveAttribute('data-front', '');
    expect(await uncovered(page, '#welcome h1, #welcome p, #welcome .button')).toEqual([]);
    // The other windows are closed, and still in the page.
    for (const id of ['work', 'tools', 'links']) await expect(win(page, id)).toBeHidden();
    // The sticky note, in the PRD's words.
    const note = page.locator('[data-sticky]');
    await expect(note).toContainText(stickyNote.hello);
    await expect(note).toContainText(stickyNote.body);
    await expect(note).toContainText(`${stickyNote.hurry} ${stickyNote.switchLabel}`);
  });

  test('MOTION-01: in the desktop view the opening is the pop alone; the page view squeeze never plays', async ({
    page,
  }) => {
    // MOTION-01: the page view opens with a startup box, the desktop view "as the windows pop
    // into place". On the first view of a visit, once Awards has popped in, no window moves and
    // its title-bar buttons are their full 24 px (SITE-04, NFR-04 target size).
    await openDesktop(page);
    expect(await page.evaluate(() => document.documentElement.hasAttribute('data-opening'))).toBe(
      true,
    );
    for (const id of ['welcome', 'awards']) {
      expect(await win(page, id).evaluate((el) => el.getAnimations().length)).toBe(0);
    }
    for (const name of ['Minimize', 'Maximize', 'Close'] as const) {
      expect((await control(page, 'awards', name).boundingBox())!.width).toBe(24);
    }
  });

  test('the icons are the five sections, a window pops in at most 0.5 s and the order stays', async ({
    page,
  }) => {
    await openDesktop(page);
    const labels = await page
      .getByRole('navigation', { name: 'Desktop' })
      .getByRole('button')
      .allInnerTexts();
    expect(labels.map((l) => l.trim())).toEqual(
      // SITE-04 acceptance 1: the sections' icons (Awards only with awards), then the apps.
      deskIcons
        .filter((i) => ids.includes(i.id) || (DESK_APPS as readonly string[]).includes(i.id))
        .map((i) => i.label),
    );
    await icon(page, 'Work').dblclick();
    await expect(win(page, 'work')).toBeVisible();
    const durations = await win(page, 'work').evaluate((el) =>
      el.getAnimations().map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0)),
    );
    durations.forEach((d) => expect(d).toBeLessThanOrEqual(500));
    // Closing every window keeps all five sections in the page, in order.
    // Front to back, as a visitor would: the window in front covers the others' buttons.
    for (const id of ['work', 'awards', 'welcome']) await control(page, id, 'Close').click();
    const left = await page
      .locator('main > section')
      .evaluateAll((all) => all.map((s) => [s.id, (s as HTMLElement).hidden]));
    expect(left).toEqual(ids.map((id) => [id, true]));
    expect((await page.content()).indexOf('id="welcome"')).toBeLessThan(
      (await page.content()).indexOf('id="links"'),
    );
  });

  test('a single click selects an icon, a double click or Enter opens it, and focus goes in and back', async ({
    page,
  }) => {
    await openDesktop(page);
    await icon(page, 'Toolbox').click();
    await expect(icon(page, 'Toolbox')).toHaveAttribute('data-selected', '');
    await expect(win(page, 'tools')).toBeHidden();

    await icon(page, 'Toolbox').focus();
    await page.keyboard.press('Enter');
    await expect(win(page, 'tools')).toBeVisible();
    await expect(win(page, 'tools')).toBeFocused();
    await expect(win(page, 'tools')).toHaveAttribute('data-front', '');

    // The keyboard reaches the title bar's buttons first.
    await page.keyboard.press('Tab');
    await expect(control(page, 'tools', 'Minimize')).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(win(page, 'tools')).toHaveAttribute('data-max', '');
    await expect(control(page, 'tools', 'Maximize')).toHaveAttribute('aria-pressed', 'true');
    await still(page);
    const box = await win(page, 'tools').boundingBox();
    expect(box).toMatchObject({ x: 0, y: 0, width: desktop.width });
    await page.keyboard.press('Enter');
    await expect(win(page, 'tools')).not.toHaveAttribute('data-max', '');

    // Escape closes the focused window and focus goes back to the icon that opened it.
    await page.keyboard.press('Escape');
    await expect(win(page, 'tools')).toBeHidden();
    await expect(icon(page, 'Toolbox')).toBeFocused();

    // Minimize hides the window, keeps it open, and puts focus on its icon; the icon brings it back.
    await icon(page, 'Links').dblclick();
    await expect(win(page, 'links')).toBeFocused();
    await control(page, 'links', 'Minimize').click();
    await expect(win(page, 'links')).toBeHidden();
    await expect(icon(page, 'Links')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(win(page, 'links')).toBeVisible();
  });

  test('a section link opens and focuses its window; clicking a window brings it to the front', async ({
    page,
  }) => {
    await openDesktop(page);
    // The intro's "See my projects" link; Awards overlaps it, so it is used by keyboard.
    await page.locator('#welcome a[href="#work"]').focus();
    await page.keyboard.press('Enter');
    await expect(win(page, 'work')).toBeVisible();
    await expect(win(page, 'work')).toBeFocused();
    await expect(win(page, 'work')).toHaveAttribute('data-front', '');
    await page.locator('#welcome h1').click();
    await expect(win(page, 'welcome')).toHaveAttribute('data-front', '');
    await expect(win(page, 'work')).not.toHaveAttribute('data-front', '');
  });

  test('dragging a title bar moves the window; every window is reachable without dragging', async ({
    page,
  }) => {
    await openDesktop(page);
    await icon(page, 'Work').dblclick();
    await still(page);
    const title = win(page, 'work').locator(':scope > h2');
    const before = (await win(page, 'work').boundingBox())!;
    const grip = (await title.boundingBox())!;
    await page.mouse.move(grip.x + 40, grip.y + grip.height / 2);
    await page.mouse.down();
    await page.mouse.move(grip.x + 140, grip.y + grip.height / 2 + 60, { steps: 5 });
    await page.mouse.up();
    const after = (await win(page, 'work').boundingBox())!;
    expect(Math.round(after.x - before.x)).toBe(100);
    expect(Math.round(after.y - before.y)).toBe(60);
    // Without dragging: every window opens from its icon with its title bar and buttons on
    // screen, and Maximize fills the desk.
    for (const i of deskIcons.filter((d) => ids.includes(d.id))) {
      await icon(page, i.label).focus();
      await page.keyboard.press('Enter');
      await expect(win(page, i.id)).toBeVisible();
      await expect(control(page, i.id, 'Close')).toBeInViewport();
      await control(page, i.id, 'Maximize').click();
      await expect(win(page, i.id)).toHaveAttribute('data-max', '');
      await still(page);
      const box = (await win(page, i.id).boundingBox())!;
      expect(box.width).toBe(desktop.width);
      await control(page, i.id, 'Maximize').click();
    }
  });

  // Owner report (2026-12-05): dragging changed a window's size, and after the screen shrank
  // windows sat off screen with their content cut.
  test('dragging a window keeps its size; after the screen shrinks every title bar is on screen', async ({
    page,
  }) => {
    await openDesktop(page);
    const size = async () => {
      const b = (await win(page, 'awards').boundingBox())!;
      return { w: Math.round(b.width), h: Math.round(b.height) };
    };
    // Measured once the window has finished popping in (its scale-up animation).
    await expect
      .poll(() => win(page, 'awards').evaluate((el) => el.getAnimations().length))
      .toBe(0);
    const before = await size();
    for (const dy of [-200, 280]) {
      const grip = (await win(page, 'awards').locator(':scope > h2').boundingBox())!;
      await page.mouse.move(grip.x + 60, grip.y + grip.height / 2);
      await page.mouse.down();
      await page.mouse.move(grip.x + 60, grip.y + grip.height / 2 + dy, { steps: 6 });
      await page.mouse.up();
      expect(await size()).toEqual(before);
    }
    await page.setViewportSize({ width: 1000, height: 600 });
    const bar = await page
      .locator('[data-desk-bar]')
      .evaluate((el) => el.getBoundingClientRect().top);
    await expect
      .poll(() =>
        page
          .locator('main > section:not([hidden]) > h2, main > section:not([hidden]) > h1')
          .evaluateAll(
            (titles, limit) =>
              titles.every((t) => {
                const r = t.getBoundingClientRect();
                return r.left >= 0 && r.top >= 0 && r.right <= 1000 && r.bottom <= limit;
              }),
            bar,
          ),
      )
      .toBe(true);
  });

  test('accessibility: no axe violations with windows open, in both themes', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openDesktop(page);
      await icon(page, 'Work').dblclick();
      await expect(win(page, 'work')).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });

  test('with reduced motion Awards is open at once and no window moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDesktop(page);
    await expect(win(page, 'awards')).toBeVisible();
    await icon(page, 'Work').dblclick();
    expect(await win(page, 'work').evaluate((el) => el.getAnimations().length)).toBe(0);
  });

  test('back to the page view, every section shows again in order', async ({ page }) => {
    await openDesktop(page);
    await control(page, 'welcome', 'Close').click();
    await page
      .locator('[data-sticky]')
      .getByRole('button', { name: stickyNote.switchLabel })
      .click();
    await expect(page.locator('html[data-desktop-ready]')).toHaveCount(0);
    for (const id of ids) await expect(win(page, id)).toBeVisible();
    await expect(page.locator('[data-win-controls]')).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Desktop' })).toHaveCount(0);
  });

  test('on a phone after "Try the desktop": windows open full width, one in front', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    await page.locator('#welcome [data-view-slot] button').click();
    await ready(page);
    await expect(page.locator('[data-sticky]')).toBeHidden();
    await expect(win(page, 'welcome')).toBeVisible();
    expect((await win(page, 'welcome').boundingBox())!.width).toBe(390);
    await icon(page, 'Work').focus();
    await page.keyboard.press('Enter');
    await still(page);
    const work = (await win(page, 'work').boundingBox())!;
    expect(work).toMatchObject({ x: 0, width: 390 });
    // The window in front is the one seen: its middle is not covered by the other.
    const middle = await page.evaluate(
      ([x, y]: [number, number]) => document.elementFromPoint(x, y)?.closest('main > section')?.id,
      [work.x + work.width / 2, work.y + 60] as [number, number],
    );
    expect(middle).toBe('work');
  });
});
