import { defineConfig, devices } from '@playwright/test';

// process.env.CI is set to "true" automatically on every GitHub Actions runner.
const isCI = !!process.env.CI;
const PORT = Number(process.env.PORT || 3000);
// BASE_URL lets the pipeline point the same tests at another environment
// (e.g. a deployed staging URL). When it is set we do not start a local server.
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // Fail the CI build if someone accidentally left test.only in the code.
  forbidOnly: isCI,
  // Retry flaky tests only on CI.
  retries: isCI ? 2 : 0,
  // GitHub-hosted runners have 4 vCPUs (Linux, public repos); 2 workers is a safe default.
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  // In CI every shard writes a "blob" report; a later job merges them into one HTML report.
  // "github" reporter turns failures into annotations on the run / PR "Files changed" tab.
  reporter: isCI
    ? [['blob'], ['github'], ['list']]
    : [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'reports/junit.xml' }]],

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // API tests do not need a browser.
    { name: 'api', testDir: './tests/api' },
    { name: 'chromium', testDir: './tests/ui', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testDir: './tests/ui', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testDir: './tests/ui', use: { ...devices['Desktop Safari'] } },
  ],

  // Playwright starts the app before the tests and stops it afterwards.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'node server/server.js',
        url: `${BASE_URL}/api/health`,
        reuseExistingServer: !isCI,
        timeout: 30_000,
      },
});
