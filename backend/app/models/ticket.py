from typing import Literal

from pydantic import BaseModel, Field

# Allowed severity values — must match the system prompt rules exactly.
Severity = Literal["Low", "Medium", "High", "Critical"]

# Allowed category values — must match the system prompt rules exactly.
Category = Literal[
    "Azure Logic Apps",
    "Azure DevOps",
    "API",
    "Database",
    "Authentication",
    "Deployment",
    "Performance",
    "Monitoring",
    "Other",
]


class TicketRequest(BaseModel):
    """Incoming request payload — the raw support ticket text."""
    ticket: str = Field(..., min_length=1, description="Support ticket description")


class TicketAnalysisResponse(BaseModel):
    summary: str
    severity: Severity
    category: Category
    possible_root_cause: str
    troubleshooting_steps: list[str]
    suggested_response: str
