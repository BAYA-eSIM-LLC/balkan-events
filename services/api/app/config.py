from urllib.parse import urlsplit

from pydantic_settings import BaseSettings


def parse_cors_origins(value: str) -> list[str]:
    """Parse a comma-separated list of exact HTTP(S) origins."""
    origins = [origin.strip().rstrip("/") for origin in value.split(",") if origin.strip()]
    if not origins:
        raise ValueError("CORS_ORIGINS must contain at least one allowed origin")
    if "*" in origins:
        if origins == ["*"]:
            return origins
        raise ValueError("CORS_ORIGINS wildcard must be the only entry")

    for origin in origins:
        parsed = urlsplit(origin)
        try:
            valid_port = parsed.port is None or 1 <= parsed.port <= 65535
        except ValueError:
            valid_port = False
        if (
            parsed.scheme not in {"http", "https"}
            or not parsed.hostname
            or parsed.username is not None
            or parsed.password is not None
            or parsed.path
            or parsed.query
            or parsed.fragment
            or not valid_port
        ):
            raise ValueError(f"CORS_ORIGINS entries must be exact HTTP(S) origins: {origin!r}")
    return origins


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+asyncpg://balkan:balkan@postgres:5432/balkan_events"
    SECRET_KEY: str = "change-me-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ALGORITHM: str = "HS256"
    ADMIN_MFA_ENCRYPTION_KEY: str = ""
    # Comma-separated origins; keep '*' only for compatibility until each deployment sets an explicit allowlist.
    CORS_ORIGINS: str = "*"

    class Config:
        env_file = ".env"


settings = Settings()
