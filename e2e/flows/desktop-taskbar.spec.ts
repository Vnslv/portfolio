import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { awards } from '../../src/content/awards';
import { DESK_APPS, deskIcons, deskMenu, shutDown } from '../../src/content/desktop';
import { sectionsFor } from '../../src/lib/awards';

// SITE-04 acceptance 4 (taskbar), 5 (menu, tidy, shut down) and 6 (shake or Tidy windows),
// MOTION-03 (the wobble at most 0.5 s), PLAY-04 (shut down) and PLAY-02 trigger 8, with NFR-04.
// No saved view: 1280 px opens the desktop view (SITE-01).
test.use({ storageState: { cookies: [], origins: [] } });

const ids: readonly string[] = sectionsFor(awards).map((s) => s.id);
// The menu opens every app (SITE-04 acceptance 5): the sections' icons, then the desktop's apps.
const apps = deskIcons
  .filter((i) => ids.includes(i.id) || (DESK_APPS as readonly string[]).includes(i.id))
  .map((i) => i.label);
const bar = (page: Page) => page.getByRole('navigation', { name: 'Taskbar' });
const menuButton = (page: Page) => bar(page).getByRole('button', { name: deskMenu.button });
const menu = (page: Page) => page.getByRole('menu', { name: deskMenu.button });
const item = (page: Page, name: string) => menu(page).getByRole('menuitem', { name, exact: true });
const task = (page: Page, title: string) =>
  bar(page).locator('[data-tasks]').getByRole('button', { name: title, exact: true });
const win = (page: Page, id: string) => page.locator(`main > section#${id}`);
const tracker = (page: Page) => page.getByRole('button', { name: /^Secrets \d\/8$/ });
const toast = (page: Page) => page.locator('[data-secret-toast]');

async function openDesktop(page: Page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('html[data-desktop-ready]')).toHaveCount(1, { timeout: 10_000 });
  await expect(win(page, 'awards')).toBeVisible();
  await expect.poll(() => page.locator('main > section[data-pop]').count()).toBe(0);
}

test.describe('SITE-04 desktop taskbar and menu', () => {
  test('the taskbar: menu, View as page, a button per open window, secrets, sound, theme, clock', async ({
    page,
  }) => {
    await openDesktop(page);
    await expect(bar(page)).toHaveCount(1);
    const names = await bar(page)
      .locator('button, [data-tray-count], time')
      .evaluateAll((all) =>
        all
          .filter((el) => (el as HTMLElement).checkVisibility())
          .map((el) => el.textContent?.trim()),
      );
    expect(names.slice(0, 4)).toEqual([deskMenu.button, 'View as page', 'Welcome', 'Awards']);
    expect(names[4]).toMatch(/0\/8$/);
    expect(names.slice(5, 7)).toEqual(['Sound', expect.stringMatching(/theme$/)]);
    expect(names[7]).toMatch(/^\d{1,2}:\d{2}/);
    // Intro.exe stays in front of Awards on load (SITE-04 acceptance 3; owner, polish round 1).
    await expect(task(page, 'Welcome')).toHaveAttribute('aria-pressed', 'true');
    await expect(task(page, 'Awards')).toHaveAttribute('aria-pressed', 'false');
    // The page view's taskbar is not shown in the ready desktop.
    await expect(page.getByRole('navigation', { name: 'Taskbar' })).toHaveCount(1);

    // A window's button: the one in front minimizes, then the button brings it back in front.
    await task(page, 'Welcome').click();
    await expect(win(page, 'welcome')).toBeHidden();
    await expect(task(page, 'Welcome')).toHaveAttribute('aria-pressed', 'false');
    await task(page, 'Welcome').click();
    await expect(win(page, 'welcome')).toBeVisible();
    await expect(task(page, 'Welcome')).toHaveAttribute('aria-pressed', 'true');
    // Another window's button brings that window to the front.
    await task(page, 'Awards').click();
    await expect(win(page, 'awards')).toBeVisible();
    await expect(task(page, 'Awards')).toHaveAttribute('aria-pressed', 'true');
    await task(page, 'Welcome').click();
    await expect(task(page, 'Welcome')).toHaveAttribute('aria-pressed', 'true');
    // Opening a window adds its button; closing it takes the button away.
    await page
      .getByRole('navigation', { name: 'Desktop' })
      .getByRole('button', { name: 'Work' })
      .dblclick();
    await expect(task(page, 'Projects')).toHaveAttribute('aria-pressed', 'true');
    await win(page, 'work').getByRole('button', { name: 'Close Projects' }).click();
    await expect(task(page, 'Projects')).toHaveCount(0);

    // View as page goes to the page view, where the page's taskbar is back.
    await bar(page).getByRole('button', { name: 'View as page' }).click();
    await expect(page.locator('html[data-desktop-ready]')).toHaveCount(0);
    await expect(bar(page).getByRole('link', { name: 'Projects' })).toBeVisible();
  });

  for (const width of [320, 390]) {
    test(`on a phone, ${width} px, with the desktop view chosen: every control and the clock fit the screen`, async ({
      page,
    }) => {
      // SITE-04 acceptance 4 and 9 and NFR-04: the desktop view on a phone, on request, keeps every
      // taskbar control reachable; below 640 px the bar takes two rows (owner, plan Round 12).
      await page.addInitScript(() => localStorage.setItem('view', 'desktop'));
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      await expect(page.locator('html[data-desktop-ready]')).toHaveCount(1, { timeout: 10_000 });
      await expect(win(page, 'welcome')).toBeVisible();
      const items = bar(page).locator('button, [data-tray-count], time');
      await expect(bar(page).locator('time')).toBeVisible();
      await expect(bar(page).getByRole('button', { name: /^Sound o(n|ff)$/ })).toBeVisible();
      await expect(bar(page).getByRole('button', { name: /theme$/ })).toBeVisible();
      for (const el of await items.all()) {
        const box = (await el.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
      // The tray's second row keeps together at the right: secrets, sound, theme, clock, each 5 px
      // after the one before, the clock at the bar's right padding (plan Round 12).
      const tray = [
        bar(page).locator('[data-tray-count]'),
        bar(page).getByRole('button', { name: /^Sound o(n|ff)$/ }),
        bar(page).getByRole('button', { name: /theme$/ }),
        bar(page).locator('time'),
      ];
      const boxes = [];
      for (const el of tray) boxes.push((await el.boundingBox())!);
      for (let i = 1; i < boxes.length; i += 1) {
        expect(boxes[i].x - (boxes[i - 1].x + boxes[i - 1].width)).toBeCloseTo(5, 0);
      }
      const last = boxes[boxes.length - 1];
      expect(width - (last.x + last.width)).toBeCloseTo(4, 0);
      // A window's button keeps room for its name.
      expect((await task(page, 'Welcome').boundingBox())!.width).toBeGreaterThanOrEqual(60);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    });
  }

  test('the menu opens every app and works with arrows, Enter and Escape; focus comes back', async ({
    page,
  }) => {
    await openDesktop(page);
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
    await menuButton(page).click();
    await expect(menu(page)).toBeVisible();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
    const items = await menu(page).getByRole('menuitem').allInnerTexts();
    expect(items.map((t) => t.trim())).toEqual([...apps, deskMenu.tidy, deskMenu.shutDown]);
    await expect(item(page, apps[0])).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(item(page, apps[1])).toBeFocused();
    await page.keyboard.press('End');
    await expect(item(page, deskMenu.shutDown)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(item(page, apps[0])).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(item(page, deskMenu.shutDown)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(item(page, apps[0])).toBeFocused();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();

    // Enter on an app opens its window, in front and focused, and closes the menu.
    for (const [label, id] of [
      ['Toolbox', 'tools'],
      ['Links', 'links'],
    ] as const) {
      await menuButton(page).press('Enter');
      await item(page, label).focus();
      await page.keyboard.press('Enter');
      await expect(menu(page)).toBeHidden();
      await expect(win(page, id)).toBeVisible();
      await expect(win(page, id)).toBeFocused();
    }
    // A click outside closes it too.
    await menuButton(page).click();
    await page.mouse.click(900, 300);
    await expect(menu(page)).toBeHidden();
  });

  test('Tidy windows minimizes all but the front window and finds Spring cleaning', async ({
    page,
  }) => {
    await openDesktop(page);
    await page
      .getByRole('navigation', { name: 'Desktop' })
      .getByRole('button', { name: 'Work' })
      .dblclick();
    await expect(win(page, 'work')).toBeVisible();
    await menuButton(page).click();
    await item(page, deskMenu.tidy).click();
    await expect(win(page, 'work')).toBeVisible();
    await expect(win(page, 'welcome')).toBeHidden();
    await expect(win(page, 'awards')).toBeHidden();
    // Still open: their buttons stay in the taskbar.
    await expect(task(page, 'Welcome')).toHaveAttribute('aria-pressed', 'false');
    await expect(tracker(page)).toHaveText('Secrets 1/8');
    await expect(toast(page)).toContainText('Spring cleaning');
    await expect(bar(page).locator('[data-tray-count]')).toHaveText(/1\/8$/);
  });

  test('shaking a window by its title bar does the same, with a wobble of at most 0.5 s', async ({
    page,
  }) => {
    await openDesktop(page);
    const title = (await win(page, 'awards').locator(':scope > h2').boundingBox())!;
    const y = title.y + title.height / 2;
    const x = title.x + 60;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 0; i < 4; i += 1) {
      await page.mouse.move(x + 60, y, { steps: 2 });
      await page.mouse.move(x - 20, y, { steps: 2 });
    }
    const wobble = await win(page, 'awards').evaluate((el) =>
      el.getAnimations().map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0)),
    );
    await page.mouse.up();
    wobble.forEach((d) => expect(d).toBeLessThanOrEqual(500));
    await expect(win(page, 'awards')).toBeVisible();
    await expect(win(page, 'welcome')).toBeHidden();
    await expect(toast(page)).toContainText('Spring cleaning');
  });

  test('Shut down shows the goodbye screen; Restart brings the desktop back', async ({ page }) => {
    await openDesktop(page);
    await menuButton(page).click();
    await item(page, deskMenu.shutDown).click();
    const goodbye = page.getByRole('dialog', { name: shutDown.message });
    await expect(goodbye).toBeVisible();
    await expect(goodbye).toContainText(shutDown.message);
    const restart = goodbye.getByRole('button', { name: shutDown.restart });
    await expect(restart).toBeFocused();
    // Nothing behind it can be reached while it shows.
    await page.keyboard.press('Tab');
    await expect(restart).toBeFocused();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await restart.click();
    await expect(goodbye).toHaveCount(0);
    await expect(win(page, 'welcome')).toBeVisible();
    await expect(win(page, 'awards')).toBeVisible();
    await expect(menuButton(page)).toBeFocused();
  });

  test('with reduced motion a shake still tidies, without the wobble', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDesktop(page);
    const title = (await win(page, 'awards').locator(':scope > h2').boundingBox())!;
    const y = title.y + title.height / 2;
    const x = title.x + 60;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 0; i < 4; i += 1) {
      await page.mouse.move(x + 60, y, { steps: 2 });
      await page.mouse.move(x - 20, y, { steps: 2 });
    }
    expect(await win(page, 'awards').evaluate((el) => el.getAnimations().length)).toBe(0);
    await page.mouse.up();
    await expect(win(page, 'welcome')).toBeHidden();
  });
});
