import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export const TEST_USER = { email: 'tester@helpdesk.test', password: 'Tester123!', name: 'Tester Automatyczny' };

const serverCommand = process.env.CI ? `npx next start -p ${PORT}` : `npx next dev -p ${PORT}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL,
    locale: 'pl-PL',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    channel: process.env.PW_CHANNEL || undefined,
  },

  projects: [
    { name: 'setup', testMatch: /auth\.setup\.js/ },

    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
      testIgnore: /mobile\.spec\.js/,
    },

    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
      testMatch: /mobile\.spec\.js/,
    },
  ],

  // osobna baza testowa, czyszczona przed każdym uruchomieniem testów
  webServer: {
    command: `node scripts/reset-test-db.mjs && ${serverCommand}`,
    url: `${baseURL}/logowanie`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_PATH: './data/test.db',
      SEED_DEMO_DATA: 'false',
      SESSION_SECRET: 'klucz-tylko-do-testow-automatycznych-0123456789',
      ADMIN_EMAIL: TEST_USER.email,
      ADMIN_PASSWORD: TEST_USER.password,
      ADMIN_NAME: TEST_USER.name,
      COOKIE_SECURE: 'false',
    },
  },
});
