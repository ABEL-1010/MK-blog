from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings

router = APIRouter(tags=["health"])


@router.get("/health")
def health(settings: Settings = Depends(get_settings)):
    """Liveness check. NestJS can call this to see if the service is up."""
    return {"status": "ok", "service": settings.app_name, "environment": settings.environment}
