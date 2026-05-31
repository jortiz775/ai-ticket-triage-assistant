# AI Ticket Triage Assistant

AI Ticket Triage Assistant is an LLM-powered internal support tool that helps engineering and support teams analyze technical incidents quickly and consistently.

## Features

- Analyze free-form support tickets with a single API call
- Structured output including summary, severity, category, root cause hypothesis, troubleshooting steps, and suggested response
- FastAPI backend with Pydantic request/response validation
- OpenAI integration with strict JSON prompting
- Safe demo mode fallback when `OPENAI_API_KEY` is not set
- React + TypeScript frontend for interactive ticket analysis
- Backend tests with Pytest
- Frontend tests with Vitest + React Testing Library
- GitHub Actions CI for test and build validation
- Docker and docker-compose setup for local containerized runs

## Tech Stack

- **Backend:** Python 3.11+, FastAPI, Pydantic, OpenAI SDK, python-dotenv
- **Frontend:** React, TypeScript, Vite, CSS
- **Testing:** Pytest, Vitest, React Testing Library
- **CI/CD:** GitHub Actions

## Architecture Overview

- **Frontend (`frontend/`)** sends ticket text to backend endpoint
- **Backend (`backend/`)** validates payload, invokes ticket analyzer service, and returns structured JSON
- **Service Layer** supports:
  - OpenAI-powered analysis in normal mode
  - deterministic mock analysis in demo mode (no API key)

## Folder Structure

```text
ai-ticket-triage-assistant/
  README.md
  .gitignore
  .env.example
  Dockerfile
  docker-compose.yml
  backend/
    requirements.txt
    main.py
    app/
      models/
        ticket.py
      services/
        ticket_analyzer.py
      routes/
        analyze.py
    tests/
      test_api.py
  frontend/
    package.json
    index.html
    src/
      App.tsx
      main.tsx
      api.ts
      types.ts
      App.css
      __tests__/
        App.test.tsx
  .github/
    workflows/
      ci.yml
```

## Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend API will be available at `http://localhost:8000`.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend app will be available at `http://localhost:5173`.

## Environment Variables

Create a `.env` file in the project root (or copy from `.env.example`):

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

Optional:

- `OPENAI_BASE_URL` for OpenAI-compatible providers (helps future Azure OpenAI adaptation)
- `BACKEND_CORS_ORIGINS` comma-separated list of allowed origins
- `VITE_API_BASE_URL` frontend API base URL (defaults to `http://localhost:8000`)

## How to Run Tests

### Backend

```bash
cd backend
pytest -q
```

### Frontend

```bash
cd frontend
npm run test -- --run
npm run build
```

## Example Input

```json
{
  "ticket": "Users report 500 errors in the billing API after today's deployment."
}
```

## Example Output

```json
{
  "summary": "Users report 500 errors in the billing API after today's deployment",
  "severity": "High",
  "category": "API",
  "possible_root_cause": "Likely configuration drift, dependency issue, or transient platform instability based on ticket symptoms.",
  "troubleshooting_steps": [
    "Review recent deployments and configuration changes around the incident time.",
    "Check service logs, traces, and monitoring alerts for correlated errors.",
    "Validate dependent services, credentials, and network connectivity."
  ],
  "suggested_response": "Thank you for the detailed report. We are actively investigating this issue and have started with log analysis and dependency validation. We will share an update with findings and next actions shortly."
}
```

## Future Improvements

- Add authentication and role-based access
- Add persistent history of analyzed tickets
- Add confidence scoring and incident trend dashboards
- Add first-class Azure OpenAI client adapter
- Add retry/backoff strategy and telemetry for external LLM calls

## Resume Bullet

- Built an end-to-end **LLM-powered ticket triage assistant** using **FastAPI + React/TypeScript**, with strict JSON structured outputs, OpenAI integration with demo fallback, full test coverage, and CI automation via GitHub Actions.
