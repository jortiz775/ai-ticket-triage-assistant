import json
import os

from dotenv import load_dotenv
from openai import OpenAI

from app.models.ticket import TicketAnalysisResponse

load_dotenv()

SYSTEM_PROMPT = """You are a senior support engineer. Analyze the support ticket and return strict JSON only with exactly these keys:
summary, severity, category, possible_root_cause, troubleshooting_steps, suggested_response.
Rules:
- severity must be one of: Low, Medium, High, Critical
- category must be one of: Azure Logic Apps, Azure DevOps, API, Database, Authentication, Deployment, Performance, Monitoring, Other
- troubleshooting_steps must be an array of concise strings
- suggested_response must be professional and customer-safe
Return JSON only and do not include markdown fences or extra text."""


class TicketAnalyzer:
    def __init__(self, api_key: str | None = None, model: str | None = None) -> None:
        self.api_key = (api_key if api_key is not None else os.getenv("OPENAI_API_KEY", "")).strip()
        self.model = model or os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        self.base_url = os.getenv("OPENAI_BASE_URL", "").strip() or None
        self.client = self._build_client() if self.api_key else None

    def _build_client(self) -> OpenAI:
        kwargs: dict[str, str] = {"api_key": self.api_key}
        if self.base_url:
            kwargs["base_url"] = self.base_url
        return OpenAI(**kwargs)

    def analyze_ticket(self, ticket: str) -> TicketAnalysisResponse:
        if self.client is None:
            return self._mock_analysis(ticket)

        try:
            completion = self.client.chat.completions.create(
                model=self.model,
                temperature=0.2,
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": ticket},
                ],
            )
            content = completion.choices[0].message.content or "{}"
            parsed = json.loads(content)
            return TicketAnalysisResponse.model_validate(parsed)
        except Exception as exc:  # pragma: no cover - external dependency behavior
            raise RuntimeError("Failed to analyze ticket with LLM service.") from exc

    def _mock_analysis(self, ticket: str) -> TicketAnalysisResponse:
        lower_ticket = ticket.lower()

        if any(keyword in lower_ticket for keyword in ["down", "outage", "500", "critical"]):
            severity = "High"
        elif any(keyword in lower_ticket for keyword in ["slow", "latency", "degraded"]):
            severity = "Medium"
        else:
            severity = "Low"

        if "auth" in lower_ticket or "login" in lower_ticket or "token" in lower_ticket:
            category = "Authentication"
        elif "sql" in lower_ticket or "database" in lower_ticket:
            category = "Database"
        elif "deploy" in lower_ticket or "release" in lower_ticket:
            category = "Deployment"
        elif "api" in lower_ticket or "endpoint" in lower_ticket:
            category = "API"
        elif "logic app" in lower_ticket:
            category = "Azure Logic Apps"
        elif "azure devops" in lower_ticket or "pipeline" in lower_ticket:
            category = "Azure DevOps"
        elif "monitor" in lower_ticket or "alert" in lower_ticket:
            category = "Monitoring"
        elif "slow" in lower_ticket or "performance" in lower_ticket:
            category = "Performance"
        else:
            category = "Other"

        summary = ticket.strip().split(".")[0][:160] or "Ticket requires engineering review."

        return TicketAnalysisResponse(
            summary=summary,
            severity=severity,
            category=category,
            possible_root_cause="Likely configuration drift, dependency issue, or transient platform instability based on ticket symptoms.",
            troubleshooting_steps=[
                "Review recent deployments and configuration changes around the incident time.",
                "Check service logs, traces, and monitoring alerts for correlated errors.",
                "Validate dependent services, credentials, and network connectivity.",
            ],
            suggested_response=(
                "Thank you for the detailed report. We are actively investigating this issue and have started "
                "with log analysis and dependency validation. We will share an update with findings and next "
                "actions shortly."
            ),
        )
