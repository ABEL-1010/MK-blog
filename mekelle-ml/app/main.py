"""Mekelle ML service.

Run in development from the mekelle-ml folder:

    fastapi dev app/main.py

Interactive docs: http://127.0.0.1:8000/docs
"""

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import get_settings
from app.core.security import require_internal_key
from app.routers import health, ranking, stats
from app.services.errors import StatsError

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Statistics and machine learning service for the Mekelle blog.",
)

if settings.cors_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST"],
        allow_headers=["*"],
    )


@app.exception_handler(StatsError)
async def stats_error_handler(_: Request, exc: StatsError):
    return JSONResponse(status_code=422, content={"detail": str(exc)})


# Health stays open so it can be used for uptime checks.
app.include_router(health.router)

# Everything under /api/v1 requires the internal key when one is configured.
api_dependencies = [Depends(require_internal_key)]
app.include_router(stats.router, prefix="/api/v1", dependencies=api_dependencies)
app.include_router(ranking.router, prefix="/api/v1", dependencies=api_dependencies)
