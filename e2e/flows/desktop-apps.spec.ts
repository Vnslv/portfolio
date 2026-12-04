import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { awards } from '../../src/content/awards';
import { cvTxt, recycleBin } from '../../src/content/desktop';
import { profile } from '../../src/content/profile';
import { projects } from '../../src/content/projects';
import { terminalWording } from '../../src/content/terminal';
import { awardId, awardsForProject } from '../../src/lib/awards';

// WORK-03 (a project opens in its own window from its folder), WORK-04 (project and section links
// open their windows; the saved view never changes; an unknown link shows the desktop normally),
// SITE-04 acceptance 1 and 8 (Terminal, CV.txt and Recycle Bin; CV.txt's summary and CV link),
// PLAY-01 (the Terminal app; open <name>), PLAY-04 and PLAY-02 trigger 7 (the Recycle Bin), NFR-04.
// No saved view: 1280 px opens the desktop view (SITE-01).
test.use({ storageState: { cookies: [], origins: [] } });

const win = (page: Page, id: string) => page.locator(`main > section#${id}`);
const projectWin = (page: Page, id: string) => win(page, `${id}-window`);
const icon = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Desktop' }).getByRole('button', { name, exact: true });
const folder = (page: Page, name: string) =>
  win(page, 'work').locator('summary').filter({ hasText: name });
const toast = (page: Page) => page.locator('[data-secret-toast]');
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('view'));
const project = (id: string) => {
  const p = projects.find((x) => x.id === id);
  if (!p?.ready) throw new Error(`fixture: ${id} is not a ready project`);
  return p;
};

async function openDesktop(page: Page, path = '/') {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(path);
  await expect(page.locator('html[data-desktop-ready]')).toHaveCount(1, { timeout: 10_000 });
  // The opening ends with the Awards window (MOTION-01), so nothing opens over what a test opens.
  await expect(win(page, 'awards')).toBeVisible();
  await expect.poll(() => page.locator('main > section[data-pop]').count()).toBe(0);
}

test.describe('Desktop apps: Work folders, project windows, Terminal, CV.txt, Recycle Bin', () => {
  test('a Work folder opens its project in its own window with the WORK-03 details', async ({
    page,
  }) => {
    await openDesktop(page);
    await icon(page, 'Work').dblclick();
    await expect(win(page, 'work')).toBeVisible();
    const idiya = project('idiya');
    // A single click selects; a double click opens (design, Desktop view).
    await folder(page, idiya.name).click();
    await expect(projectWin(page, 'idiya')).toHaveCount(0);
    await folder(page, idiya.name).dblclick();
    const w = projectWin(page, 'idiya');
    await expect(w).toBeVisible();
    await expect(w).toBeFocused();
    await expect(w.getByRole('heading', { level: 2 })).toHaveText(idiya.name);
    await expect(w).toContainText('Problem');
    await expect(w).toContainText(idiya.problem);
    await expect(w).toContainText('What I did');
    for (const point of idiya.work.points) await expect(w).toContainText(point);
    // The folder stays a folder: the details are not unfolded in the Work window.
    await expect(win(page, 'work').locator('#idiya').getByText(idiya.problem)).toBeHidden();
    // Its taskbar button, and keyboard: Escape closes it and focus goes back to the folder.
    await expect(
      page.getByRole('navigation', { name: 'Taskbar' }).getByRole('button', { name: idiya.name }),
    ).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(w).toHaveCount(0);
    await expect(folder(page, idiya.name)).toBeFocused();
    // With the keyboard, Enter on a folder opens it.
    await page.keyboard.press('Enter');
    await expect(projectWin(page, 'idiya')).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('AWARD-02: an awarded project window links to its award', async ({ page }) => {
    await openDesktop(page);
    await icon(page, 'Work').dblclick();
    // AWARD-02: an awarded project's award links to it, opening the Awards window there.
    const heron = project('heronpay');
    const award = awardsForProject(heron, awards)[0];
    if (!award) throw new Error('fixture: HeronPay has an award');
    await folder(page, heron.name).dblclick();
    await projectWin(page, 'heronpay')
      .locator(`a[href="#${awardId(award)}"]`)
      .click();
    await expect(win(page, 'awards')).toBeVisible();
    await expect(win(page, 'awards')).toHaveAttribute('data-front', '');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('links: /#idiya opens its project window, /#work its section; the saved view stays', async ({
    page,
  }) => {
    await openDesktop(page, '/#idiya');
    await expect(projectWin(page, 'idiya')).toBeVisible();
    await expect(projectWin(page, 'idiya')).toHaveAttribute('data-front', '');
    expect(await saved(page)).toBeNull();
    await openDesktop(page, '/#work');
    await expect(win(page, 'work')).toBeVisible();
    await expect(win(page, 'work')).toHaveAttribute('data-front', '');
    expect(await saved(page)).toBeNull();
    // A link used on the open desktop opens its window too.
    await page.evaluate(() => (location.hash = 'heronpay'));
    await expect(projectWin(page, 'heronpay')).toBeVisible();
    expect(await saved(page)).toBeNull();
  });

  test('error: an unknown link shows the desktop normally', async ({ page }) => {
    await openDesktop(page, '/#no-such-thing');
    await expect(win(page, 'welcome')).toBeVisible();
    await expect(win(page, 'awards')).toBeVisible();
    await expect(page.locator('main > section:not([hidden])')).toHaveCount(2);
    expect(await saved(page)).toBeNull();
  });

  test('the Terminal app answers, and open <name> opens windows', async ({ page }) => {
    await openDesktop(page);
    await icon(page, 'Terminal').dblclick();
    const term = win(page, 'terminal');
    await expect(term).toBeVisible();
    const input = term.getByRole('textbox', { name: terminalWording.name });
    await input.fill('open heronpay');
    await input.press('Enter');
    await expect(projectWin(page, 'heronpay')).toBeVisible();
    await expect(projectWin(page, 'heronpay')).toHaveAttribute('data-front', '');
    // Hacker voice (PLAY-02 trigger 1) counts here as on the page.
    await expect(toast(page)).toContainText('Hacker voice');
    await term.click();
    await input.fill('open tools');
    await input.press('Enter');
    await expect(win(page, 'tools')).toBeVisible();
    await input.fill('open nowhere');
    await input.press('Enter');
    await expect(term).toContainText(terminalWording.openMissing('nowhere'));
    expect(await saved(page)).toBeNull();
  });

  test('CV.txt shows the summary from the content files and the CV link', async ({ page }) => {
    await openDesktop(page);
    await icon(page, 'CV.txt').dblclick();
    const cv = win(page, 'cv');
    await expect(cv).toBeVisible();
    await expect(cv.getByRole('heading', { level: 2 })).toHaveText(cvTxt.title);
    if (!profile.about || !profile.cvUrl) throw new Error('fixture: the profile has about and CV');
    await expect(cv).toContainText(profile.name);
    await expect(cv).toContainText(profile.intro);
    await expect(cv).toContainText(profile.about);
    await expect(cv.getByRole('link', { name: terminalWording.cvLink })).toHaveAttribute(
      'href',
      profile.cvUrl,
    );
  });

  test('the Recycle Bin lists the four files, answers each, and finds Dumpster diver', async ({
    page,
  }) => {
    await openDesktop(page);
    await icon(page, 'Recycle Bin').dblclick();
    const bin = win(page, 'recycle');
    await expect(bin).toBeVisible();
    await expect(toast(page)).toContainText('Dumpster diver');
    await expect(page.getByRole('button', { name: /^Secrets 1\/8$/ })).toBeVisible();
    await expect(bin.locator('[data-bin-file]')).toHaveText([...recycleBin.files]);
    for (const name of recycleBin.files) {
      await bin.getByRole('button', { name, exact: true }).click();
      await expect(bin.getByRole('status')).toHaveText(
        `Can't restore ${name}: Vonn already fixed it.`,
      );
    }
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('every new app opens from the VonnOS menu too, and its window closes by keyboard', async ({
    page,
  }) => {
    await openDesktop(page);
    for (const [label, id] of [
      ['Terminal', 'terminal'],
      ['CV.txt', 'cv'],
      ['Recycle Bin', 'recycle'],
    ] as const) {
      await page
        .getByRole('navigation', { name: 'Taskbar' })
        .getByRole('button', { name: 'VonnOS' })
        .click();
      await page.getByRole('menu').getByRole('menuitem', { name: label, exact: true }).click();
      await expect(win(page, id)).toBeVisible();
      await expect(win(page, id)).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(win(page, id)).toHaveCount(0);
    }
  });
});
