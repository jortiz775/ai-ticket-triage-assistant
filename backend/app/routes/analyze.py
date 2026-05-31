from fastapi import APIRouter, HTTPException

from app.models.ticket import TicketAnalysisResponse, TicketRequest
from app.services.ticket_analyzer import TicketAnalyzer

router = APIRouter(prefix="/api", tags=["ticket-analysis"])
analyzer = TicketAnalyzer()


@router.post("/analyze-ticket", response_model=TicketAnalysisResponse)
def analyze_ticket(payload: TicketRequest) -> TicketAnalysisResponse:
    if not payload.ticket.strip():
        raise HTTPException(status_code=400, detail="Ticket must not be empty.")

    try:
        return analyzer.analyze_ticket(payload.ticket)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
