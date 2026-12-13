import { defineConfig, devices } from '@playwright/test';

const PORT = 5099;
export const STAFF_PIN = '1357';

// Locally this drives your installed Chrome (no browser download). In CI, `npx playwright install chromium`
// and set PW_CHANNEL= (empty) to use Playwright's bundled Chromium.
const channel = process.env.PW_CHANNEL ?? (process.env.CI ? undefined : 'chrome');

export default defineConfig({
  testDir: '.',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: channel || undefined,
    trace: 'retain-on-failure',
  },
  projects: [
    // Reduced motion: each step jumps straight to the clip's end frame, so flows are fast and deterministic.
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, testIgnore: /phone/ },
    // Real playback of the local 720p clips on a phone-sized screen (no CDN needed).
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, testMatch: /phone/ },
  ],
  webServer: {
    command: 'npm run build && node server/src/index.js',
    cwd: '..',
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { PORT: String(PORT), STORE: 'memory', STAFF_PIN, AUTO_READY: 'false', ORDER_RATE_LIMIT: '1000', API_RATE_LIMIT: '100000' },
  },
});
