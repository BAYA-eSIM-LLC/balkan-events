import pytest
from cryptography.fernet import Fernet
from httpx import AsyncClient
from datetime import datetime, timedelta
from app.config import settings
from app.models.user import User, UserRole
from app.models.refresh_token import RefreshToken
from sqlalchemy import select
from app.security import hash_password, create_refresh_token, create_access_token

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
    recovery_code = verify.json()["recovery_codes"][0]
    assert len(verify.json()["recovery_codes"]) == 10

    login = await client.post("/admin/auth/login", json={**credentials, "code": "654321"})
    assert login.status_code == 200
    assert login.json()["access_token"]
    assert login.json()["refresh_token"]
    admin_me = await client.get("/admin/me", headers={"Authorization": "Bearer " + login.json()["access_token"]})
    assert admin_me.status_code == 200

    refreshed = await client.post("/auth/refresh", json={"refresh_token": login.json()["refresh_token"]})
    assert refreshed.status_code == 200
    assert refreshed.json()["access_token"]
    assert refreshed.json()["refresh_token"]

    recovery_login = await client.post("/admin/auth/login", json={**credentials, "recovery_code": recovery_code})
    assert recovery_login.status_code == 200
    replay_recovery = await client.post("/admin/auth/login", json={**credentials, "recovery_code": recovery_code})
    assert replay_recovery.status_code == 401

    replay = await client.post("/admin/auth/login", json={**credentials, "code": "654321"})
    assert replay.status_code == 401

@pytest.mark.asyncio
async def test_legacy_admin_refresh_token_is_rejected_and_revoked(client: AsyncClient, db_session):
    admin = User(
        email="admin-legacy-refresh@example.com",
        password_hash=hash_password("strong-password-123"),
        role=UserRole.ADMIN.value,
        is_active=True,
    )
    db_session.add(admin)
    await db_session.commit()
    raw_refresh, token_hash = create_refresh_token()
    db_session.add(RefreshToken(
        user_id=admin.id,
        token_hash=token_hash,
        expires_at=datetime.utcnow() + timedelta(days=1),
        admin_mfa_verified=False,
    ))
    await db_session.commit()

    response = await client.post("/auth/refresh", json={"refresh_token": raw_refresh})
    assert response.status_code == 401
    assert "MFA" in response.json()["detail"]

    stored_result = await db_session.execute(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
    stored = stored_result.scalar_one()
    assert stored.is_revoked is True


@pytest.mark.asyncio
async def test_legacy_admin_access_token_is_rejected(client: AsyncClient, db_session):
    admin = User(
        email="admin-legacy-access@example.com",
        password_hash=hash_password("strong-password-123"),
        role=UserRole.ADMIN.value,
        is_active=True,
    )
    db_session.add(admin)
    await db_session.commit()
    token = create_access_token({"sub": str(admin.id), "role": admin.role})
    response = await client.get("/admin/me", headers={"Authorization": "Bearer " + token})
    assert response.status_code == 401
    assert "MFA" in response.json()["detail"]
