"""Application settings, read from environment variables or a .env file.

Every variable is prefixed with ML_, for example ML_INTERNAL_API_KEY.
"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="ML_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Mekelle ML"
    environment: str = "development"

    # Shared secret that the NestJS backend sends in the X-Internal-Key header.
    # Leave empty in local development to disable the check.
    internal_api_key: str = ""

    # Browser origins allowed to call this service directly. Normally only
    # NestJS calls it, so this stays empty outside development.
    cors_origins: list[str] = []

    # Default confidence level used when a request does not specify one.
    default_confidence: float = 0.95


@lru_cache
def get_settings() -> Settings:
    return Settings()
