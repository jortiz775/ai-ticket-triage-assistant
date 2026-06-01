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
- End-to-end tests with Playwright (API + browser UI, screenshots committed to repo)
- GitHub Actions CI for test and build validation
- Docker and docker-compose setup for local containerized runs

## Tech Stack

- **Backend:** Python 3.11+, FastAPI, Pydantic, OpenAI SDK, python-dotenv
- **Frontend:** React, TypeScript, Vite, CSS
- **Testing:** Pytest, Vitest, React Testing Library, Playwright (e2e)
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

## Local Setup (Windows)

Python 3.11 is required. If it is not installed, use winget:

```powershell
winget install Python.Python.3.11 --scope user --accept-package-agreements --accept-source-agreements
```

### Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Start the backend **from the `backend/` directory** — this is required so that
`python-dotenv` can find the `.env` file in the project root:

```powershell
# Always run from backend/ — not from the project root
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

> **Windows note:** If the `Activate.ps1` script is not recognized (common in
> VS Code integrated terminals), run uvicorn via the venv Python directly:
>
> ```powershell
> $python = "C:\path\to\repo\backend\.venv\Scripts\python.exe"
> Set-Location "C:\path\to\repo\backend"
> & $python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
> ```

Backend API will be available at `http://localhost:8000`.  
Interactive API docs: `http://localhost:8000/docs`.

### Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Frontend app will be available at `http://localhost:5173`.

## Environment Variables

Copy `.env.example` to `.env` in the project root and fill in your key:

```powershell
Copy-Item .env.example .env
```

```env
OPENAI_API_KEY=sk-...your-key-here...
OPENAI_MODEL=gpt-4o-mini
```

### OpenAI API key — least-privilege setup

This app only calls the **Chat Completions** endpoint. When creating a key at
[platform.openai.com/api-keys](https://platform.openai.com/api-keys):

1. Create a dedicated **Project** (e.g. `ai-ticket-triage`) to scope the key.
2. Grant only **Model capabilities → Write**.
3. Leave all other permissions (Files, Assistants, Fine-tuning, etc.) off.

The `.env` file is listed in `.gitignore` and will never be committed.

### Demo mode (no API key)

If `OPENAI_API_KEY` is empty the app runs in **demo mode**: the backend
returns a deterministic mock response using keyword matching. No external
calls are made. This is useful for development and UI testing.

### Troubleshooting: stale backend process

If the UI returns generic responses even after setting the API key, a stale
backend process started from a different directory may still be answering
requests (the old process loads without the `.env` key).

**Fix:** kill all processes on port 8000 and restart from `backend/`:

```powershell
# Find and kill stale processes
netstat -ano | Select-String ":8000"
Stop-Process -Id <PID> -Force

# Restart clean
Set-Location backend
& ".venv\Scripts\python.exe" -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Optional:

- `OPENAI_BASE_URL` for OpenAI-compatible providers (helps future Azure OpenAI adaptation)
- `BACKEND_CORS_ORIGINS` comma-separated list of allowed origins
- `VITE_API_BASE_URL` frontend API base URL (defaults to `http://localhost:8000`)

## How to Run Tests

### Backend (Pytest)

Unit tests for the FastAPI routes and mock/real analyzer logic.  
Run from the `backend/` directory with the virtual environment activated:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1   # activate the venv (Windows)
pytest -q
```

Expected output: all tests pass with no external API calls needed (mock mode
is used automatically when `OPENAI_API_KEY` is not set).

---

### Frontend (Vitest)

Component tests using React Testing Library — no browser or server required:

```powershell
cd frontend
npm run test -- --run   # run once and exit
```

To also verify the production build compiles without TypeScript errors:

```powershell
npm run build
```

---

### End-to-End (Playwright)

Browser + API integration tests. Playwright **auto-starts both servers** before
the tests run, so you do not need to start them manually.

> **Prerequisite (first time only):** install Node dependencies and the
> Chromium browser from the project root:
>
> ```powershell
> cd ..   # go to the project root (ai-ticket-triage-assistant/)
> npm install
> npx playwright install chromium
> ```

#### Run all e2e tests (backend API + browser UI)

```powershell
# From the project root
npm run test:e2e
```

#### Run only the backend API tests (no browser)

```powershell
npm run test:e2e:api
```

#### Run only the browser UI tests

```powershell
npm run test:e2e:ui
```

#### View the HTML report

After the run, open the interactive report in your browser:

```powershell
npm run report
```

The report opens at `http://localhost:9323` and contains every test step with
its screenshot embedded inline.

#### Committed screenshots

Named screenshots from each test step are saved to `screenshots/` and
committed to the repository so you can see the app working without running it:

| File | What it shows |
|---|---|
| `01-page-load.png` | Initial page with empty form |
| `02-empty-validation-error.png` | Validation error on empty submit |
| `03-all-samples-verified.png` | All three sample buttons verified |
| `04-ticket-entered.png` | Ticket text typed into textarea |
| `05-analysis-results.png` | Full AI analysis results panel |
| `06-button-disabled-while-loading.png` | Button disabled during API call |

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
