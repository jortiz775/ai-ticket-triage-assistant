import sys
from pathlib import Path

from fastapi.testclient import TestClient

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.routes import analyze as analyze_route
from main import app

client = TestClient(app)


def test_health_check() -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_empty_ticket_validation() -> None:
    response = client.post("/api/analyze-ticket", json={"ticket": "   "})

    assert response.status_code == 400
    assert response.json() == {"detail": "Ticket must not be empty."}


def test_successful_mock_analysis_response(monkeypatch) -> None:
    monkeypatch.setattr(analyze_route.analyzer, "client", None)

    response = client.post(
        "/api/analyze-ticket",
        json={"ticket": "Users see 500 errors on the billing API after deployment."},
    )

    assert response.status_code == 200
    assert response.json()["summary"]
    assert response.json()["severity"] in {"Low", "Medium", "High", "Critical"}


def test_response_schema_validation(monkeypatch) -> None:
    monkeypatch.setattr(analyze_route.analyzer, "client", None)

    response = client.post(
        "/api/analyze-ticket",
        json={"ticket": "Authentication token refresh keeps failing for mobile users."},
    )

    body = response.json()
    assert response.status_code == 200
    assert set(body.keys()) == {
        "summary",
        "severity",
        "category",
        "possible_root_cause",
        "troubleshooting_steps",
        "suggested_response",
    }
    assert isinstance(body["troubleshooting_steps"], list)
    assert body["category"] in {
        "Azure Logic Apps",
        "Azure DevOps",
        "API",
        "Database",
        "Authentication",
        "Deployment",
        "Performance",
        "Monitoring",
        "Other",
    }
