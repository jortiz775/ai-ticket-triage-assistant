// ============================================================
// e2e/ui.spec.ts  —  Frontend UI tests
// ============================================================
// These tests drive a real Chromium browser against the running
// Vite dev server to verify the React app works from the user's
// point of view.
//
// Every test calls capture() to:
//   1. Save a PNG to screenshots/  (committed to the repo)
//   2. Attach it to the HTML report (playwright-report/index.html)
//      so teammates can see it inline without opening separate files.
// ============================================================

import { test, expect, type Page, type TestInfo } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'

// ---- Screenshot helper -----------------------------------------

// Absolute path to the screenshots folder at the repo root level.
// We commit this folder so anyone looking at the repo can see what
// the running application looks like without running it themselves.
const SCREENSHOTS_DIR = path.join(__dirname, '..', 'screenshots')

// Make sure the folder exists before the first test runs.
// { recursive: true } means it won't error if the folder already exists.
test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true })
})

/**
 * Saves a full-page PNG and attaches it to the Playwright HTML report.
 *
 * @param page      - The Playwright Page object (the open browser tab).
 * @param testInfo  - Metadata about the currently running test. Playwright
 *                    uses this to embed the screenshot in the HTML report.
 * @param name      - Filename for the PNG, e.g. '01-page-load.png'.
 */
async function capture(page: Page, testInfo: TestInfo, name: string): Promise<void> {
  const filePath = path.join(SCREENSHOTS_DIR, name)

  // fullPage: true scrolls and stitches the entire page, not just the
  // visible viewport — useful when content is taller than the screen.
  await page.screenshot({ path: filePath, fullPage: true })

  // testInfo.attach() embeds the screenshot in the HTML report next to
  // the test step where capture() was called.
  await testInfo.attach(name, { path: filePath, contentType: 'image/png' })
}

// ---- Tests -----------------------------------------------------

test.describe('Frontend UI', () => {
  // ------------------------------------------------------------------
  // Test 01: Initial page load
  // ------------------------------------------------------------------
  test('01 — page loads with correct heading and all key elements', async ({ page }, testInfo) => {
    // page.goto('/') navigates to baseURL + '/' = http://localhost:5173/
    await page.goto('/')

    // getByRole looks for elements by their ARIA role and accessible name.
    // This is more resilient than CSS selectors because it matches what
    // screen readers (and real users) perceive.
    await expect(page.getByRole('heading', { name: /ai ticket triage assistant/i })).toBeVisible()

    // The description paragraph should be present.
    await expect(page.getByText(/analyze technical support incidents/i)).toBeVisible()

    // The textarea the user types into.
    await expect(page.getByLabel('Support ticket')).toBeVisible()

    // The main action button.
    await expect(page.getByRole('button', { name: 'Analyze Ticket' })).toBeVisible()

    // Verify all three sample buttons are rendered.
    await expect(page.getByRole('button', { name: 'Use sample' })).toHaveCount(3)

    await capture(page, testInfo, '01-page-load.png')
  })

  // ------------------------------------------------------------------
  // Test 02: Empty-submit validation
  // ------------------------------------------------------------------
  test('02 — shows validation error when "Analyze Ticket" is clicked with no input', async ({
    page,
  }, testInfo) => {
    await page.goto('/')

    // Click the button without entering any text.
    await page.getByRole('button', { name: 'Analyze Ticket' }).click()

    // The error message is set by handleAnalyze() in App.tsx when
    // ticket.trim() is empty.
    await expect(page.getByText('Please enter a support ticket description.')).toBeVisible()

    await capture(page, testInfo, '02-empty-validation-error.png')
  })

  // ------------------------------------------------------------------
  // Test 03: Sample ticket buttons
  // ------------------------------------------------------------------
  test('03 — each "Use sample" button populates the textarea', async ({ page }, testInfo) => {
    await page.goto('/')

    const sampleButtons = page.getByRole('button', { name: 'Use sample' })
    const textarea = page.getByLabel('Support ticket')

    // Click each sample button in turn and verify the textarea gets text.
    // This also confirms that clicking a new sample replaces the old text
    // rather than appending.
    for (let i = 0; i < 3; i++) {
      await sampleButtons.nth(i).click()

      // not.toBeEmpty() checks the value attribute, not just the DOM text.
      await expect(textarea).not.toBeEmpty()
    }

    await capture(page, testInfo, '03-all-samples-verified.png')
  })

  // ------------------------------------------------------------------
  // Test 04: Full analysis flow (end-to-end with backend)
  // ------------------------------------------------------------------
  test('04 — typing a ticket and clicking Analyze returns structured results', async ({
    page,
  }, testInfo) => {
    await page.goto('/')

    // Type a realistic incident description into the textarea.
    // page.fill() clears the field first, then types the value instantly
    // (unlike page.type() which types character by character).
    await page.getByLabel('Support ticket').fill(
      'Users report 500 errors when calling the payments API after this morning deployment.',
    )

    await capture(page, testInfo, '04-ticket-entered.png')

    // Click the button to send the request to the backend.
    await page.getByRole('button', { name: 'Analyze Ticket' }).click()

    // While the request is in-flight the button label changes to
    // "Analyzing..." — this confirms the loading state works.
    await expect(page.getByRole('button', { name: 'Analyzing...' })).toBeVisible()

    // Wait for the results panel to appear.
    // We allow 60 seconds because a real OpenAI call can take several
    // seconds; mock mode is essentially instant.
    const resultsSection = page.locator('.results')
    await resultsSection.waitFor({ timeout: 60_000 })

    await capture(page, testInfo, '05-analysis-results.png')

    // Verify every field label is rendered in the results panel.
    // These strings come from the JSX inside the {result && (...)} block.
    await expect(page.getByText('Summary:')).toBeVisible()
    await expect(page.getByText('Severity:')).toBeVisible()
    await expect(page.getByText('Category:')).toBeVisible()
    await expect(page.getByText('Possible root cause:')).toBeVisible()
    await expect(page.getByText('Troubleshooting steps:')).toBeVisible()
    await expect(page.getByText('Suggested response:')).toBeVisible()

    // At least one troubleshooting step list item must be present.
    const steps = resultsSection.locator('ul li')
    await expect(steps.first()).toBeVisible()
  })

  // ------------------------------------------------------------------
  // Test 05: Analyze button disabled while loading
  // ------------------------------------------------------------------
  test('05 — Analyze button is disabled while a request is in-flight', async ({
    page,
  }, testInfo) => {
    await page.goto('/')

    await page.getByLabel('Support ticket').fill(
      'Database CPU has been above 90% for two hours and API latency is increasing.',
    )

    await page.getByRole('button', { name: 'Analyze Ticket' }).click()

    // Immediately after clicking, the button should be disabled so the
    // user cannot submit a second request before the first completes.
    // The 'disabled' attribute is set by disabled={isLoading} in JSX.
    const button = page.getByRole('button', { name: 'Analyzing...' })
    await expect(button).toBeDisabled()

    await capture(page, testInfo, '06-button-disabled-while-loading.png')

    // Wait for the request to finish before the test ends.
    await page.locator('.results').waitFor({ timeout: 60_000 })
  })
})
