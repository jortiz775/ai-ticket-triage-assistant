import type { TicketAnalysisResponse } from './types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export async function analyzeTicket(ticket: string): Promise<TicketAnalysisResponse> {
  const response = await fetch(`${API_BASE_URL}/api/analyze-ticket`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ticket }),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({ detail: 'Request failed.' }))
    throw new Error(errorBody.detail || 'Request failed.')
  }

  return response.json() as Promise<TicketAnalysisResponse>
}
