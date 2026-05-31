import { useState } from 'react'
import { analyzeTicket } from './api'
import type { TicketAnalysisResponse } from './types'
import './App.css'

const SAMPLE_TICKETS = [
  'Users report 500 errors when calling the payments API after this morning deployment.',
  'Azure DevOps pipeline started failing at the integration test stage with auth token errors.',
  'Database CPU has been above 90% for two hours and API latency is increasing.',
]

function App() {
  const [ticket, setTicket] = useState('')
  const [result, setResult] = useState<TicketAnalysisResponse | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleAnalyze = async () => {
    if (!ticket.trim()) {
      setError('Please enter a support ticket description.')
      setResult(null)
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const analysis = await analyzeTicket(ticket)
      setResult(analysis)
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Analysis failed.'
      setError(message)
      setResult(null)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="card">
        <h1>AI Ticket Triage Assistant</h1>
        <p className="description">
          Analyze technical support incidents and generate structured triage guidance for engineering and support teams.
        </p>

        <div className="samples">
          <span>Sample tickets:</span>
          <div className="sample-buttons">
            {SAMPLE_TICKETS.map((sample) => (
              <button key={sample} type="button" className="secondary" onClick={() => setTicket(sample)}>
                Use sample
              </button>
            ))}
          </div>
        </div>

        <label htmlFor="ticket-input">Support ticket</label>
        <textarea
          id="ticket-input"
          value={ticket}
          onChange={(event) => setTicket(event.target.value)}
          rows={8}
          placeholder="Describe the issue, timeline, impact, and observed errors..."
        />

        <button type="button" onClick={handleAnalyze} disabled={isLoading}>
          {isLoading ? 'Analyzing...' : 'Analyze Ticket'}
        </button>

        {error && <p className="error">{error}</p>}

        {result && (
          <section className="results" aria-label="Analysis results">
            <h2>Analysis</h2>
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

export default App
