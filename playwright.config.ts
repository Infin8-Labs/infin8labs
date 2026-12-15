import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const API_PORT = 5055;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 45_000,
  expect: { timeout: 7_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      // The contact API, started with empty SMTP settings so tests can never send real email.
      command: 'node server.js',
      port: API_PORT,
      reuseExistingServer: false,
      env: { PORT: String(API_PORT), SMTP_USER: '', SMTP_PASS: '', SMTP_SEND_TO: '', NODE_ENV: 'test' },
    },
  ],
  projects: [
    {
      name: 'desktop-chromium',
      testIgnore: /api\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile-chromium',
      testIgnore: /(api|responsive)\.spec\.ts/,
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'iphone-webkit',
      testIgnore: /(api|responsive)\.spec\.ts/,
      use: { ...devices['iPhone 13'] },
    },
    {
      name: 'tablet-chromium',
      testIgnore: /(api|responsive)\.spec\.ts/,
      use: { ...devices['iPad (gen 7)'], browserName: 'chromium' },
    },
    {
      name: 'api',
      testMatch: /api\.spec\.ts/,
      use: { baseURL: `http://localhost:${API_PORT}` },
    },
  ],
});
