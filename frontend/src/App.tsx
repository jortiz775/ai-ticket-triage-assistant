// ============================================================
// App.tsx
// ============================================================
// This is the main (and only) React component of the app.
// React is a JavaScript library for building user interfaces.
// A "component" is just a function that returns HTML-like code
// called JSX. React calls this function every time the state
// (data) changes and updates only the parts of the page that
// need to change — you never touch the DOM (page elements)
// manually.
// ============================================================

// React itself. 'useState' is a "hook" — a special function
// that lets a component remember a value between renders.
import { useState } from 'react'

// The function we wrote in api.ts that talks to the backend.
import { analyzeTicket } from './api'

// The TypeScript shape of what the backend returns.
// 'import type' is removed at build time; it only helps the
// editor give you autocomplete and catch typos.
import type { TicketAnalysisResponse } from './types'

// CSS styles for this component. Vite (our build tool) bundles
// this into the final app automatically.
import './App.css'

// ---- SAMPLE_TICKETS -----------------------------------------
// A plain JavaScript array (list) of pre-written ticket texts.
// ALL_CAPS naming is a convention that means "this value never
// changes while the app is running".
const SAMPLE_TICKETS = [
  'Users report 500 errors when calling the payments API after this morning deployment.',
  'Azure DevOps pipeline started failing at the integration test stage with auth token errors.',
  'Database CPU has been above 90% for two hours and API latency is increasing.',
]

// ---- App component ------------------------------------------
// This is the root component — the starting point of the UI.
// React renders whatever JSX this function returns into the
// browser's <div id="root"> element (see index.html).
function App() {
  // useState returns a pair: [currentValue, setterFunction].
  // When you call the setter, React re-runs this whole function
  // and redraws only the parts of the page that changed.

  // 'ticket' holds whatever the user has typed in the textarea.
  // Starts as an empty string.
  const [ticket, setTicket] = useState('')

  // 'result' holds the AI analysis the backend sends back.
  // Starts as null (nothing yet).
  // "TicketAnalysisResponse | null" means it can be either
  // the analysis object OR null — the | is "or" in TypeScript.
  const [result, setResult] = useState<TicketAnalysisResponse | null>(null)

  // 'error' holds a message shown to the user when something
  // goes wrong. Starts as an empty string (no error).
  const [error, setError] = useState('')

  // 'isLoading' is a boolean (true/false) that tracks whether
  // we are currently waiting for the backend to respond.
  // We use it to disable the button so the user cannot click
  // twice and send two requests at the same time.
  const [isLoading, setIsLoading] = useState(false)

  // ---- handleAnalyze ----------------------------------------
  // This function runs when the user clicks "Analyze Ticket".
  // 'const' means we are storing the function in a variable.
  // 'async' allows us to use 'await' inside — it pauses the
  // function at each await until the network call finishes,
  // without freezing the browser.
  const handleAnalyze = async () => {
    // .trim() removes leading and trailing whitespace.
    // If the textarea is empty (or only spaces), show an error
    // and stop here with 'return'.
    if (!ticket.trim()) {
      setError('Please enter a support ticket description.')
      setResult(null) // clear any previous result
      return
    }

    // Show the loading state and clear the previous error
    // before we fire the network request.
    setIsLoading(true)
    setError('')

    // 'try/catch/finally' handles errors from async operations.
    // Code inside 'try' runs normally.
    // If anything inside 'try' throws an error, execution jumps
    // to 'catch' so the app doesn't crash.
    // 'finally' always runs — success or failure — so we can
    // clean up (turn off the loading spinner).
    try {
      // Send the ticket text to the backend and wait for the
      // structured analysis to come back.
      const analysis = await analyzeTicket(ticket)

      // Store the analysis in state so React redraws the results.
      setResult(analysis)
    } catch (requestError) {
      // 'instanceof Error' checks if the thrown value is a
      // proper JavaScript Error object (it usually is).
      // If so, use its .message; otherwise use a safe fallback.
      const message = requestError instanceof Error ? requestError.message : 'Analysis failed.'
      setError(message)
      setResult(null) // clear any stale previous result
    } finally {
      // Always turn off the loading spinner when we are done,
      // whether the request succeeded or failed.
      setIsLoading(false)
    }
  }

  // ---- JSX (the returned UI) --------------------------------
  // 'return' hands React the description of what to draw.
  // JSX looks like HTML but it is JavaScript. Rules differ from HTML:
  //   - Use className instead of class (class is a reserved JS word)
  //   - Self-closing tags must end with /> (e.g. <input />)
  //   - Curly braces { } let you drop any JavaScript expression
  //     directly into the markup.
  return (
    // <main> is the top-level page landmark (accessibility).
    // className maps to the CSS class 'app-shell' in App.css.
    <main className="app-shell">

      {/* <section> groups related content. 'card' styles it as
          a white rounded box. In JSX, comments use this syntax. */}
      <section className="card">
        <h1>AI Ticket Triage Assistant</h1>
        <p className="description">
          Analyze technical support incidents and generate structured triage guidance for engineering and support teams.
        </p>

        {/* Sample ticket buttons -----------------------------------
            We loop over the SAMPLE_TICKETS array with .map().
            .map() transforms each item in the array into a JSX
            element. React needs a unique 'key' prop on each
            element so it can efficiently update the list later.
            Here we use the ticket text itself as the key because
            all samples are unique strings. */}
        <div className="samples">
          <span>Sample tickets:</span>
          <div className="sample-buttons">
            {SAMPLE_TICKETS.map((sample) => (
              // onClick is an event handler. The arrow function
              // () => setTicket(sample) runs when the button is
              // clicked, putting the sample text into the textarea.
              <button key={sample} type="button" className="secondary" onClick={() => setTicket(sample)}>
                Use sample
              </button>
            ))}
          </div>
        </div>

        {/* Ticket textarea ----------------------------------------
            'htmlFor' links this label to the textarea via its id,
            so clicking the label focuses the textarea. */}
        <label htmlFor="ticket-input">Support ticket</label>
        <textarea
          id="ticket-input"
          // 'value' makes this a "controlled" input: React owns
          // the value and keeps it in sync with the 'ticket' state.
          value={ticket}
          // onChange fires on every keystroke. We update 'ticket'
          // state with whatever is now in the box.
          onChange={(event) => setTicket(event.target.value)}
          rows={8}
          placeholder="Describe the issue, timeline, impact, and observed errors..."
        />

        {/* Analyze button -----------------------------------------
            'disabled={isLoading}' greys out the button while we
            wait for the network, preventing double-submissions.
            The ternary inside { } swaps the label text:
            condition ? valueIfTrue : valueIfFalse */}
        <button type="button" onClick={handleAnalyze} disabled={isLoading}>
          {isLoading ? 'Analyzing...' : 'Analyze Ticket'}
        </button>

        {/* Error message ------------------------------------------
            '&&' is short-circuit rendering: if 'error' is an
            empty string (falsy), nothing is rendered. If 'error'
            has text (truthy), the <p> is shown. */}
        {error && <p className="error">{error}</p>}

        {/* Results panel -----------------------------------------
            Same short-circuit trick: only render when 'result'
            is not null (i.e. we have a successful response). */}
        {result && (
          <section className="results" aria-label="Analysis results">
            <h2>Analysis</h2>

            {/* result.summary, result.severity, etc. are the fields
                defined in the TicketAnalysisResponse interface.
                We just display them as text inside <p> elements. */}
            <p>
              <strong>Summary:</strong> {result.summary}
            </p>
            <p>
              <strong>Severity:</strong> {result.severity}
            </p>
            <p>
              <strong>Category:</strong> {result.category}
            </p>
            <p>
              <strong>Possible root cause:</strong> {result.possible_root_cause}
            </p>

            {/* troubleshooting_steps is an array, so we map over
                it again to render each step as a list item <li>. */}
            <div>
              <strong>Troubleshooting steps:</strong>
              <ul>
                {result.troubleshooting_steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>

            <p>
              <strong>Suggested response:</strong> {result.suggested_response}
            </p>
          </section>
        )}
      </section>
    </main>
  )
}

// 'export default' makes App the default export of this file.
// main.tsx imports it and mounts it into the page.
export default App
