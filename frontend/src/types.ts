export type Severity = 'Low' | 'Medium' | 'High' | 'Critical'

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

export interface TicketAnalysisResponse {
  summary: string
  severity: Severity
  category: Category
  possible_root_cause: string
  troubleshooting_steps: string[]
  suggested_response: string
}
