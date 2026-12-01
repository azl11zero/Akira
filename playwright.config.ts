import { defineConfig, devices } from '@playwright/test';

// Enforce separate test DB for Playwright suite to never run against or modify dev DB
if (!process.env.DATABASE_URL_TEST) {
  process.env.DATABASE_URL_TEST = 'postgresql://postgres:postgres@localhost:5432/akiracozer_test?schema=public';
}
process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;
if (!process.env.NODE_ENV) {
  (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
}
process.env.TEST_OVERRIDE_SECRET = 'akira-internal-test-session-secret-9d4f2';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'npm run db:test:sync && npx.cmd next start -p 5000',
    url: 'http://localhost:5000',
    reuseExistingServer: true,
    timeout: 120 * 1000,
    env: {
      PLAYWRIGHT: '1',
      NODE_ENV: 'test',
      TEST_OVERRIDE_SECRET: 'akira-internal-test-session-secret-9d4f2',
      DATABASE_URL: process.env.DATABASE_URL_TEST || 'postgresql://postgres:postgres@localhost:5432/akiracozer_test?schema=public',
      DATABASE_URL_TEST: process.env.DATABASE_URL_TEST || 'postgresql://postgres:postgres@localhost:5432/akiracozer_test?schema=public',
    },
  },
});
