from typing import Literal

from pydantic import BaseModel, Field

Severity = Literal["Low", "Medium", "High", "Critical"]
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
    ticket: str = Field(..., min_length=1, description="Support ticket description")


class TicketAnalysisResponse(BaseModel):
    summary: str
    severity: Severity
    category: Category
    possible_root_cause: str
    troubleshooting_steps: list[str]
    suggested_response: str
