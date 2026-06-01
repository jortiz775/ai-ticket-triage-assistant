import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.analyze import router as analyze_router

app = FastAPI(title="AI Ticket Triage Assistant API")

# CORS origins are read from the environment so they can be tightened in
# production without code changes. Defaults allow the local Vite dev server.
cors_origins = os.getenv(
    "BACKEND_CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register the /api/analyze-ticket route
app.include_router(analyze_router)


@app.get("/health")
def health_check() -> dict[str, str]:
    """Liveness probe — returns 200 OK when the server is ready."""
    return {"status": "ok"}
