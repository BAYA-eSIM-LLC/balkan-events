import pytest
import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.database import get_db

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://test_user:test_password@localhost:5432/balkan_events_test",
)


@pytest.fixture
async def db_session():
    engine = create_async_engine(DATABASE_URL, echo=False, pool_pre_ping=True)
    Session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with Session() as session:
        yield session
    await engine.dispose()


async def override_get_db():
    engine = create_async_engine(DATABASE_URL, echo=False, pool_pre_ping=True)
    Session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with Session() as session:
        try:
            yield session
        finally:
            await session.close()
    await engine.dispose()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture
async def client():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c

async def login_admin_with_mfa(client, db_session, user, monkeypatch, password="pass123456"):
    from cryptography.fernet import Fernet
    import pyotp
    from app.config import settings
    from app.models.admin_mfa import AdminMFACredential

    key = Fernet.generate_key()
    monkeypatch.setattr(settings, "ADMIN_MFA_ENCRYPTION_KEY", key.decode())
    secret = pyotp.random_base32()
    db_session.add(AdminMFACredential(
        user_id=user.id,
        secret_encrypted=Fernet(key).encrypt(secret.encode()).decode(),
        is_enabled=True,
        last_totp_step=-1,
    ))
    await db_session.commit()
    code = pyotp.TOTP(secret).now()
    response = await client.post("/admin/auth/login", json={
        "email": user.email,
        "password": password,
        "code": code,
    })
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}
