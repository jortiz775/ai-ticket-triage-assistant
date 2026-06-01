// ============================================================
// api.ts
// ============================================================
// This file is responsible for talking to the backend server.
// The frontend (React) and backend (Python/FastAPI) are two
// separate programs. They communicate over HTTP — the same
// protocol your browser uses to load websites.
// This file contains the function that sends a ticket to the
// backend and returns the AI analysis back to the UI.
// ============================================================

// "import type" pulls in the TypeScript shape definition so we
// can describe what the backend is expected to return.
// The 'type' keyword means this import is erased at build time
// and has zero cost at runtime.
import type { TicketAnalysisResponse } from './types'

// "import.meta.env" is a Vite feature that reads environment
// variables set before the app starts (e.g. in a .env file).
// VITE_API_BASE_URL lets you point the frontend at a different
// server (staging, production) without changing this code.
// The "||" means: use the env variable IF it exists,
// otherwise fall back to localhost:8000 (local development).
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// ---- analyzeTicket ------------------------------------------
// 'export' makes this function available to other files.
// 'async' means the function will pause and wait for the
// network response instead of freezing the whole browser tab.
// The return type Promise<TicketAnalysisResponse> means:
// "this function will eventually give you a TicketAnalysisResponse".
export async function analyzeTicket(ticket: string): Promise<TicketAnalysisResponse> {
  // fetch() sends an HTTP request to the backend.
  // We build the full URL by putting API_BASE_URL and the
  // path together using a template literal (backtick string).
  const response = await fetch(`${API_BASE_URL}/api/analyze-ticket`, {
    // POST means "send data to the server" (vs GET which just reads).
    method: 'POST',

    // Headers are metadata about the request.
    // 'Content-Type: application/json' tells the server that
    // the body we are sending is formatted as JSON.
    headers: {
      'Content-Type': 'application/json',
    },

    // JSON.stringify converts a JavaScript object into a JSON string
    // so it can travel over the network as plain text.
    // { ticket } is shorthand for { ticket: ticket }.
    body: JSON.stringify({ ticket }),
  })

  // response.ok is true for HTTP status codes 200–299 (success).
  // Any other code (400, 404, 500, …) means something went wrong.
  if (!response.ok) {
    // Try to read the error detail the server included in its response.
    // .catch(() => ...) handles the case where the response body is
    // not valid JSON at all — we just use a safe fallback object.
    const errorBody = await response.json().catch(() => ({ detail: 'Request failed.' }))

    // 'throw new Error(...)' stops execution and signals to the caller
    // that something went wrong. The caller (App.tsx) will catch this.
    throw new Error(errorBody.detail || 'Request failed.')
  }

  // response.json() reads the response body and parses it from
  // a JSON string back into a JavaScript object.
  // "as Promise<TicketAnalysisResponse>" is a TypeScript cast —
  // we are telling TypeScript "trust us, this matches the shape".
  return response.json() as Promise<TicketAnalysisResponse>
}
