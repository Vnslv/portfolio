import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { profile } from '../../src/content/profile';
import { projects } from '../../src/content/projects';

// PLAY-01 acceptance 1 to 5 in the page view (desktop and page come in T06), and PLAY-02
// triggers 1 and 2.
const input = (page: Page) => page.getByRole('textbox', { name: 'Terminal' });
const log = (page: Page) => page.locator('#welcome').getByRole('log');
const tracker = (page: Page) => page.getByRole('button', { name: /^Secrets \d\/8$/ });

async function ready(page: Page) {
  await expect(input(page)).toBeEnabled();
}

async function type(page: Page, command: string) {
  await input(page).fill(command);
  await input(page).press('Enter');
}

test.describe('PLAY-01 terminal, page view', () => {
  test('help, projects, open idiya and sudo hire vonn', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await expect(page.locator('#welcome')).toContainText('C:\\VONN>');

    await type(page, 'help');
    await expect(log(page)).toContainText('C:\\VONN> help');
    await expect(log(page)).toContainText(
      'Commands: help, whoami, projects, awards, tools, open <name>, cv, hire, sudo hire vonn, theme, sound, desktop, page, clear',
    );
    await expect(input(page)).toHaveValue('');

    await type(page, 'projects');
    for (const p of projects) await expect(log(page)).toContainText(p.name);

    await type(page, 'open idiya');
    await expect(page).toHaveURL(/#idiya$/);
    await expect(page.locator('#idiya details')).toHaveJSProperty('open', true);
    await expect(page.locator('#idiya')).toBeInViewport();

    await input(page).scrollIntoViewIfNeeded();
    await type(page, 'sudo hire vonn');
    await expect(log(page)).toContainText('[sudo] password for recruiter: ********');
    await expect(log(page)).toContainText('Access granted. Opening CV...');
    await expect(log(page).getByRole('link', { name: 'Download Resume' })).toHaveAttribute(
      'href',
      profile.cvUrl!,
    );
    // PLAY-02: ran a command, and sudo hire vonn.
    await expect(tracker(page)).toHaveText('Secrets 2/8');
  });

  test('theme and sound switch, clear empties the output', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await ready(page);
    await type(page, 'theme');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(log(page)).toContainText('Dark theme');
    await expect(page.getByRole('button', { name: 'Light theme' })).toBeVisible();
    await type(page, 'sound');
    await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(log(page)).toContainText('Sound on');
    await type(page, 'clear');
    await expect(log(page)).toHaveText('');
  });

  test('error: unknown commands and names get their lines; typed markup stays text', async ({
    page,
  }) => {
    await page.goto('/');
    await ready(page);
    await type(page, 'make coffee');
    await expect(log(page)).toContainText(
      "'make coffee' is not recognized as a command. Try help.",
    );
    await type(page, 'open nothing');
    await expect(log(page)).toContainText("No section or project called 'nothing'. Try projects.");
    await type(page, '<img src=x onerror=alert(1)>');
    await expect(log(page)).toContainText("'<img src=x onerror=alert(1)>' is not recognized");
    await expect(log(page).locator('img')).toHaveCount(0);
    // An unknown command is not a secret.
    await expect(tracker(page)).toHaveText('Secrets 1/8');
  });

  test('the input has a label, answers are announced politely, and arrows recall history', async ({
    page,
  }) => {
    await page.goto('/');
    await ready(page);
    await expect(log(page)).toHaveAttribute('aria-live', 'polite');
    await type(page, 'help');
    await type(page, 'whoami');
    await expect(log(page)).toContainText(profile.intro);
    await input(page).press('ArrowUp');
    await expect(input(page)).toHaveValue('whoami');
    await input(page).press('ArrowUp');
    await expect(input(page)).toHaveValue('help');
    await input(page).press('ArrowUp');
    await expect(input(page)).toHaveValue('help');
    await input(page).press('ArrowDown');
    await expect(input(page)).toHaveValue('whoami');
    await input(page).press('ArrowDown');
    await expect(input(page)).toHaveValue('');
  });

  test('what the visitor types is never stored or sent', async ({ page }) => {
    const SENTINEL = 'zebra-4271';
    const sent: string[] = [];
    page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''}`));
    await page.goto('/');
    await ready(page);
    sent.length = 0;
    await type(page, `echo ${SENTINEL}`);
    await type(page, `open ${SENTINEL}`);
    await expect(log(page)).toContainText(SENTINEL);
    expect(sent.filter((s) => s.includes(SENTINEL))).toEqual([]);
    const stored = await page.evaluate(() =>
      [localStorage, sessionStorage].flatMap((s) =>
        Object.keys(s).map((k) => `${k}=${s.getItem(k) ?? ''}`),
      ),
    );
    expect(stored.filter((s) => s.includes(SENTINEL))).toEqual([]);
    expect(await page.evaluate(() => document.cookie)).not.toContain(SENTINEL);
  });

  test('at 390 px the prompt is one line until something is typed', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await ready(page);
    const box = page.locator('[data-terminal]');
    const before = (await box.boundingBox())!;
    expect(before.height).toBeLessThanOrEqual(56);
    await expect(input(page)).toHaveAttribute('placeholder', 'type help');
    await expect(box.getByText('VonnOS terminal.')).toBeHidden();
    await input(page).pressSequentially('h');
    await expect(box.getByText('VonnOS terminal.')).toBeVisible();
    expect((await box.boundingBox())!.height).toBeGreaterThan(before.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  });

  test('wide: the greeting shows from the start', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await ready(page);
    await expect(page.locator('[data-terminal]')).toContainText(
      'VonnOS terminal. Type help and press Enter.',
    );
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the prompt is there but disabled, and the intro reads as before', async ({ page }) => {
      await page.goto('/');
      await expect(input(page)).toBeDisabled();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.name);
    });
  });

  test('NFR-04: no axe violations after commands, in both themes', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      await ready(page);
      await type(page, 'cv');
      await type(page, 'make coffee');
      expect((await new AxeBuilder({ page }).include('#welcome').analyze()).violations).toEqual([]);
    }
  });
});
