import time
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from cryptography.fernet import Fernet, InvalidToken
import pyotp

from app.config import settings
from app.database import get_db
from app.models.user import User, ADMIN_ROLES
from app.models.admin_mfa import AdminMFACredential
from app.security import verify_password
from app.routers.auth import _issue_tokens, TokenResponse

router = APIRouter(prefix="/admin/auth", tags=["admin-auth"])

class AdminCredentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)

class AdminEnrollVerify(AdminCredentials):
    code: str = Field(pattern=r"^\d{6}$")

class AdminLogin(AdminCredentials):
    code: str | None = Field(default=None, pattern=r"^\\d{6}$")

def _fernet() -> Fernet:
    key = settings.ADMIN_MFA_ENCRYPTION_KEY
    if not key:
        raise HTTPException(status_code=503, detail="Admin MFA is not configured")
    try:
        return Fernet(key.encode("ascii"))
    except Exception:
        raise HTTPException(status_code=503, detail="Admin MFA encryption configuration is invalid")

async def _admin_for_credentials(data: AdminCredentials, db: AsyncSession) -> User:
    email = str(data.email).strip().lower()
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()
    if not user or not user.is_active or user.role not in ADMIN_ROLES or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid administrator credentials")
    return user

def _matched_totp_step(secret: str, code: str) -> int | None:
    totp = pyotp.TOTP(secret)
    current = int(time.time() // totp.interval)
    for step in (current - 1, current, current + 1):
        if step > 0 and totp.verify(code, for_time=step * totp.interval, valid_window=0):
            return step
    return None

@router.post("/enroll/start")
async def enroll_start(data: AdminCredentials, db: AsyncSession = Depends(get_db)):
    user = await _admin_for_credentials(data, db)
    existing = await db.get(AdminMFACredential, user.id)
    if existing and existing.is_enabled:
        raise HTTPException(status_code=409, detail="MFA is already enabled")
    secret = pyotp.random_base32()
    encrypted = _fernet().encrypt(secret.encode()).decode()
    if existing:
        existing.secret_encrypted = encrypted
        existing.is_enabled = False
        existing.last_totp_step = -1
    else:
        db.add(AdminMFACredential(user_id=user.id, secret_encrypted=encrypted, is_enabled=False, last_totp_step=-1))
    await db.commit()
    uri = pyotp.TOTP(secret).provisioning_uri(name=user.email, issuer_name="BALKAN EVENTS Admin")
    return {"secret": secret, "otpauth_uri": uri, "message": "Skenirajte QR kod u autentifikacijskoj aplikaciji i potvrdite kod."}

@router.post("/enroll/verify")
async def enroll_verify(data: AdminEnrollVerify, db: AsyncSession = Depends(get_db)):
    user = await _admin_for_credentials(data, db)
    credential = await db.get(AdminMFACredential, user.id)
    if not credential or credential.is_enabled:
        raise HTTPException(status_code=409, detail="MFA enrollment is not pending")
    try:
        secret = _fernet().decrypt(credential.secret_encrypted.encode()).decode()
    except (InvalidToken, ValueError):
        raise HTTPException(status_code=503, detail="Stored MFA credential cannot be decrypted")
    if not data.code:
        raise HTTPException(status_code=401, detail="Invalid administrator credentials")
    matched_step = _matched_totp_step(secret, data.code)
    if matched_step is None:
        raise HTTPException(status_code=401, detail="Invalid verification code")
    credential.is_enabled = True
    credential.last_totp_step = matched_step
    await db.commit()
    return {"mfa_enabled": True, "message": "MFA je uspješno aktiviran."}

@router.post("/login", response_model=TokenResponse)
async def admin_login(data: AdminLogin, db: AsyncSession = Depends(get_db)):
    user = await _admin_for_credentials(data, db)
    credential = await db.get(AdminMFACredential, user.id)
    if not credential or not credential.is_enabled:
        raise HTTPException(status_code=403, detail="Admin MFA enrollment is required")
    try:
        secret = _fernet().decrypt(credential.secret_encrypted.encode()).decode()
    except (InvalidToken, ValueError):
        raise HTTPException(status_code=503, detail="Stored MFA credential cannot be decrypted")
    matched_step = _matched_totp_step(secret, data.code)
    if matched_step is None:
        raise HTTPException(status_code=401, detail="Invalid administrator credentials")
    # Atomic compare-and-set prevents reuse of the same time-based code across concurrent requests.
    result = await db.execute(
        update(AdminMFACredential)
        .where(
            AdminMFACredential.user_id == user.id,
            AdminMFACredential.is_enabled.is_(True),
            AdminMFACredential.last_totp_step < matched_step,
        )
        .values(last_totp_step=matched_step, updated_at=datetime.utcnow())
    )
    if result.rowcount != 1:
        await db.rollback()
        raise HTTPException(status_code=401, detail="Invalid administrator credentials")
    await db.commit()
    return await _issue_tokens(user, db, admin_mfa_verified=True)
