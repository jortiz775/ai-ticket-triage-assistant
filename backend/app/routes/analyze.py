from fastapi import APIRouter, HTTPException

from app.models.ticket import TicketAnalysisResponse, TicketRequest
from app.services.ticket_analyzer import TicketAnalyzer

router = APIRouter(prefix="/api", tags=["ticket-analysis"])

# Single shared analyzer instance — reads OPENAI_API_KEY once at startup.
# If the key is absent it silently falls back to mock mode.
analyzer = TicketAnalyzer()


@router.post("/analyze-ticket", response_model=TicketAnalysisResponse)
def analyze_ticket(payload: TicketRequest) -> TicketAnalysisResponse:
    """Analyze a support ticket and return structured triage data.

    Returns 400 if the ticket body is empty.
    Returns 502 if the upstream LLM call fails.
    """
    if not payload.ticket.strip():
        raise HTTPException(status_code=400, detail="Ticket must not be empty.")

    try:
        return analyzer.analyze_ticket(payload.ticket)
    except RuntimeError as exc:
        # Wrap upstream failures in a 502 so the client knows it's not their fault.
        raise HTTPException(status_code=502, detail=str(exc)) from exc
