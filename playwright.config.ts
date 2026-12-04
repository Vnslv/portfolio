import { defineConfig, devices } from '@playwright/test';

const port = process.env.PORT ?? '3000';
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './e2e/flows',
  testIgnore: '_example-flow.spec.ts',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  // The flows written for the page layout run in the page view: a saved choice wins over the
  // width (SITE-01). Flows for the views and the desktop clear it with their own storageState.
  use: {
    baseURL,
    storageState: {
      cookies: [],
      origins: [{ origin: baseURL, localStorage: [{ name: 'view', value: 'page' }] }],
    },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm start',
    url: baseURL,
    // Never reuse a server this run did not start: a different app on the port would be tested.
    reuseExistingServer: false,
  },
});
