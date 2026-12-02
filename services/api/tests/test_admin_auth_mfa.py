import pytest
from cryptography.fernet import Fernet
from httpx import AsyncClient
from app.config import settings
from app.models.user import User, UserRole
from app.security import hash_password

@pytest.mark.asyncio
async def test_admin_password_only_login_is_blocked(client: AsyncClient, db_session):
    admin = User(
        email="admin-password-only@example.com",
        password_hash=hash_password("strong-password-123"),
        role=UserRole.ADMIN.value,
        is_active=True,
    )
    db_session.add(admin)
    await db_session.commit()

    response = await client.post("/auth/login", json={
        "email": admin.email,
        "password": "strong-password-123",
    })
    assert response.status_code == 403
    assert "MFA" in response.json()["detail"]
    assert "access_token" not in response.json()

@pytest.mark.asyncio
async def test_admin_mfa_enrollment_and_login_are_server_enforced(
    client: AsyncClient, db_session, monkeypatch
):
    from app.routers import admin_auth

    monkeypatch.setattr(settings, "ADMIN_MFA_ENCRYPTION_KEY", Fernet.generate_key().decode())
    steps = iter([100, 101, 101])
    monkeypatch.setattr(admin_auth, "_matched_totp_step", lambda secret, code: next(steps))

    admin = User(
        email="admin-mfa@example.com",
        password_hash=hash_password("strong-password-123"),
        role=UserRole.SUPERADMIN.value,
        is_active=True,
    )
    db_session.add(admin)
    await db_session.commit()

    credentials = {"email": admin.email, "password": "strong-password-123"}
    start = await client.post("/admin/auth/enroll/start", json=credentials)
    assert start.status_code == 200
    assert start.json()["secret"]
    assert start.json()["otpauth_uri"].startswith("otpauth://totp/")

    verify = await client.post("/admin/auth/enroll/verify", json={**credentials, "code": "123456"})
    assert verify.status_code == 200
    assert verify.json()["mfa_enabled"] is True

    login = await client.post("/admin/auth/login", json={**credentials, "code": "654321"})
    assert login.status_code == 200
    assert login.json()["access_token"]
    assert login.json()["refresh_token"]

    replay = await client.post("/admin/auth/login", json={**credentials, "code": "654321"})
    assert replay.status_code == 401
