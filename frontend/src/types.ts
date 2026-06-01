// ============================================================
// types.ts
// ============================================================
// This file defines the "shapes" of data used across the app.
// In TypeScript, a "type" or "interface" is like a contract:
// it says "any value that uses this label MUST have exactly
// these fields, with exactly these kinds of data".
// The browser never runs this file directly — TypeScript uses
// it only while you write code, to catch mistakes early.
// ============================================================

// ---- Severity -----------------------------------------------
// A "type alias" gives a name to a set of allowed values.
// The pipe symbol | means "or", so Severity can be
// exactly one of these four strings — nothing else.
// 'export' makes it visible to other files that import it.
export type Severity = 'Low' | 'Medium' | 'High' | 'Critical'

// ---- Category -----------------------------------------------
// Same idea as Severity — a list of allowed string values.
// The backend AI will always return one of these categories
// when it classifies a ticket.
export type Category =
  | 'Azure Logic Apps'
  | 'Azure DevOps'
  | 'API'
  | 'Database'
  | 'Authentication'
  | 'Deployment'
  | 'Performance'
  | 'Monitoring'
  | 'Other'

// ---- TicketAnalysisResponse ---------------------------------
// An "interface" describes the shape of an object.
// This one mirrors what the Python backend sends back as JSON
// after it analyzes a ticket. Every field listed here will
// be present in that response.
export interface TicketAnalysisResponse {
  // A short, one-sentence description of the problem.
  // "string" means it is plain text.
  summary: string

  // How urgent the ticket is. Must be one of the four
  // values defined in the Severity type above.
  severity: Severity

  // Which technology area the problem belongs to.
  // Must be one of the values in the Category type above.
  category: Category

  // The AI's best guess at what caused the issue.
  possible_root_cause: string

  // An ordered list of things to try to fix the problem.
  // "string[]" means "an array (list) of strings".
  troubleshooting_steps: string[]

  // A ready-to-send message the support agent can copy
  // and paste when replying to the person who filed the ticket.
  suggested_response: string
}
