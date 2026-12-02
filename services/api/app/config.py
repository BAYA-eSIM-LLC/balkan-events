from pydantic_settings import BaseSettings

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
