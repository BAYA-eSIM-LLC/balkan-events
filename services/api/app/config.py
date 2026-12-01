from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+asyncpg://balkan:balkan@postgres:5432/balkan_events"
    SECRET_KEY: str = "change-me-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ALGORITHM: str = "HS256"
    STRIPE_SECRET_KEY: str = ""
    STRIPE_WEBHOOK_SECRET: str = ""
    STRIPE_SUCCESS_URL: str = "https://balkanevents.org/checkout?order={ORDER_ID}&paid=1&session_id={CHECKOUT_SESSION_ID}"
    STRIPE_CANCEL_URL: str = "https://balkanevents.org/checkout/cancel"

    class Config:
        env_file = ".env"

settings = Settings()
