// ============================================================
// e2e/api.spec.ts  —  Backend API tests
// ============================================================
// These tests talk directly to the FastAPI backend over HTTP
// using Playwright's built-in request context.  No browser is
// opened — this is the Playwright equivalent of Postman or curl.
//
// The backend runs in mock mode when OPENAI_API_KEY is not set,
// so all tests pass with zero external dependencies.
// ============================================================

import { test, expect } from '@playwright/test'

// The backend always listens on this port (see playwright.config.ts).
const API = 'http://localhost:8000'

// ---- /health ---------------------------------------------------
test.describe('Backend API — health check', () => {
  test('GET /health returns 200 and {"status":"ok"}', async ({ request }) => {
    // 'request' is Playwright's HTTP client — it works like fetch()
    // but is optimised for testing (better error messages, retries, etc.).
    const response = await request.get(`${API}/health`)

    // HTTP 200 means the server started and is ready to accept traffic.
    expect(response.status()).toBe(200)

    // The body must exactly match what main.py returns.
    expect(await response.json()).toEqual({ status: 'ok' })
  })
})

// ---- /api/analyze-ticket ---------------------------------------
test.describe('Backend API — analyze-ticket', () => {
  test('rejects a whitespace-only ticket with HTTP 400', async ({ request }) => {
    // The server should validate the input before calling any LLM.
    const response = await request.post(`${API}/api/analyze-ticket`, {
      // 'data' is automatically JSON-serialised and the Content-Type
      // header is set to application/json for you.
      data: { ticket: '   ' },
    })

    // 400 Bad Request — the client sent invalid data.
    expect(response.status()).toBe(400)

    const body = await response.json()
    // The detail field is what the frontend shows to the user.
    expect(body.detail).toBe('Ticket must not be empty.')
  })

  test('returns HTTP 200 and all required fields for a valid ticket', async ({ request }) => {
    const response = await request.post(`${API}/api/analyze-ticket`, {
      data: {
        ticket:
          'Users report 500 errors when calling the payments API after this morning deployment.',
      },
    })

    expect(response.status()).toBe(200)
    const body = await response.json()

    // Every field the frontend's TicketAnalysisResponse interface
    // declares must be present in the response.
    expect(body).toHaveProperty('summary')
    expect(body).toHaveProperty('severity')
    expect(body).toHaveProperty('category')
    expect(body).toHaveProperty('possible_root_cause')
    expect(body).toHaveProperty('troubleshooting_steps')
    expect(body).toHaveProperty('suggested_response')
  })

  test('severity is one of the four allowed enum values', async ({ request }) => {
    const response = await request.post(`${API}/api/analyze-ticket`, {
      data: {
        ticket: 'Database CPU has been above 90% for two hours and API latency is increasing.',
      },
    })

    expect(response.status()).toBe(200)
    const { severity } = await response.json()

    // The TypeScript Severity type only allows these four strings.
    expect(['Low', 'Medium', 'High', 'Critical']).toContain(severity)
  })

  test('troubleshooting_steps is a non-empty array of strings', async ({ request }) => {
    const response = await request.post(`${API}/api/analyze-ticket`, {
      data: {
        ticket:
          'Azure DevOps pipeline started failing at the integration test stage with auth token errors.',
      },
    })

    expect(response.status()).toBe(200)
    const { troubleshooting_steps } = await response.json()

    // The frontend renders this as a <ul> list — it must be an array.
    expect(Array.isArray(troubleshooting_steps)).toBe(true)
    expect(troubleshooting_steps.length).toBeGreaterThan(0)

    // Every item in the list should be a non-empty string.
    for (const step of troubleshooting_steps) {
      expect(typeof step).toBe('string')
      expect(step.trim().length).toBeGreaterThan(0)
    }
  })

  test('category is one of the nine allowed enum values', async ({ request }) => {
    // These are the exact values defined in types.ts > Category.
    const VALID_CATEGORIES = [
      'Azure Logic Apps',
      'Azure DevOps',
      'API',
      'Database',
      'Authentication',
      'Deployment',
      'Performance',
      'Monitoring',
      'Other',
    ]

    const response = await request.post(`${API}/api/analyze-ticket`, {
      data: { ticket: 'Authentication token refresh keeps failing for mobile users.' },
    })

    expect(response.status()).toBe(200)
    const { category } = await response.json()
    expect(VALID_CATEGORIES).toContain(category)
  })

  test('all three sample tickets return successful analyses', async ({ request }) => {
    // These are the same three samples hard-coded in App.tsx.
    const SAMPLES = [
      'Users report 500 errors when calling the payments API after this morning deployment.',
      'Azure DevOps pipeline started failing at the integration test stage with auth token errors.',
      'Database CPU has been above 90% for two hours and API latency is increasing.',
    ]

    for (const ticket of SAMPLES) {
      const response = await request.post(`${API}/api/analyze-ticket`, {
        data: { ticket },
      })
      // Each sample must succeed regardless of which code path is hit
      // (real OpenAI or mock mode).
      expect(response.status()).toBe(200)
    }
  })
})
