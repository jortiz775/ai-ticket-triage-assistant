// ============================================================
// playwright.config.ts
// ============================================================
// Central configuration for all Playwright e2e tests.
//
// Key behaviours:
//   • Auto-starts the FastAPI backend and the Vite dev server
//     before any test runs.  If either port is already in use
//     (servers started manually) Playwright reuses them.
//   • Runs tests sequentially so numbered screenshots are
//     always captured in order.
//   • Saves an HTML report to playwright-report/  ← commit this
//   • Saves named screenshots to screenshots/      ← commit this
// ============================================================

import { defineConfig, devices } from '@playwright/test'
import * as path from 'path'

// ---- Python interpreter -----------------------------------------
// Playwright spawns webServer in a fresh process that does NOT
// inherit the shell's activated virtual-env.  We therefore point
// directly at the interpreter inside the venv instead of relying
// on the PATH variable.
const pythonExe =
  process.platform === 'win32'
    ? path.join(__dirname, 'backend', '.venv', 'Scripts', 'python.exe')
    : path.join(__dirname, 'backend', '.venv', 'bin', 'python')

export default defineConfig({
  // Where to find test files.
  testDir: './e2e',

  // Run tests one at a time so screenshots reflect a clear sequence.
  fullyParallel: false,

  // Fail the run immediately if a test uses test.only() in CI.
  forbidOnly: !!process.env.CI,

  // One retry in CI to smooth over flaky network conditions.
  retries: process.env.CI ? 1 : 0,

  reporter: [
    // HTML report — open playwright-report/index.html to see embedded
    // screenshots and a step-by-step trace for each test.
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    // Readable terminal output while running locally.
    ['list'],
  ],

  use: {
    // All page.goto('/') calls resolve relative to this URL.
    baseURL: 'http://localhost:5173',

    // Capture a screenshot automatically on test failure so you can
    // see exactly what the browser looked like when things broke.
    screenshot: 'only-on-failure',

    // Record a trace on the first retry so you can replay what happened.
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // ---- Server auto-start ----------------------------------------
  // Playwright starts these before the test suite and stops them after.
  // reuseExistingServer: true  →  if the port is already open (you
  // started the server manually), Playwright connects to it instead
  // of trying to launch a second instance.
  webServer: [
    {
      // FastAPI backend — started with the venv Python directly.
      command: `"${pythonExe}" -m uvicorn main:app --port 8000`,
      cwd: path.join(__dirname, 'backend'),
      port: 8000,
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      // React + Vite frontend.
      command: 'npm run dev',
      cwd: path.join(__dirname, 'frontend'),
      url: 'http://localhost:5173',
      reuseExistingServer: true,
      timeout: 30_000,
    },
  ],
})
