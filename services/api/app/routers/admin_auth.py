import time
import hashlib
import secrets
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, update, delete, case
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession
from cryptography.fernet import Fernet, InvalidToken
import pyotp

from app.config import settings
from app.database import get_db
from app.models.user import User, UserRole, ADMIN_ROLES
from app.models.refresh_token import RefreshToken
from app.models.audit import AuditLog
from app.deps import require_role
from app.models.admin_mfa import AdminMFACredential, AdminAuthAttempt, AdminMFARecoveryCode
from app.security import verify_password
from app.routers.auth import _issue_tokens, TokenResponse

router = APIRouter(prefix="/admin/auth", tags=["admin-auth"])

class AdminCredentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)

class AdminEnrollVerify(AdminCredentials):
    code: str = Field(pattern=r"^\d{6}$")

class AdminLogin(AdminCredentials):
    code: str | None = Field(default=None, pattern=r"^\d{6}$")
    recovery_code: str | None = Field(default=None, pattern=r"^[A-F0-9]{4}(-[A-F0-9]{4}){7}$")

class AdminMFAReset(BaseModel):
    target_user_id: int
    code: str = Field(pattern=r"^\d{6}$")
    reason: str = Field(min_length=12, max_length=500)

def _fernet() -> Fernet:
    key = settings.ADMIN_MFA_ENCRYPTION_KEY
    if not key:
        raise HTTPException(status_code=503, detail="Admin MFA is not configured")
    try:
        return Fernet(key.encode("ascii"))
    except Exception:
        raise HTTPException(status_code=503, detail="Admin MFA encryption configuration is invalid")

RATE_LIMIT_ATTEMPTS = 8
RATE_LIMIT_WINDOW = timedelta(minutes=15)

def _attempt_key(email: str, request: Request) -> str:
    client_ip = request.client.host if request.client else "unknown"
    return hashlib.sha256(f"{email}|{client_ip}".encode()).hexdigest()

async def _check_rate_limit(db: AsyncSession, key: str):
    attempt = await db.get(AdminAuthAttempt, key)
    if attempt and attempt.window_started_at > datetime.utcnow() - RATE_LIMIT_WINDOW and attempt.attempts >= RATE_LIMIT_ATTEMPTS:
        raise HTTPException(status_code=429, detail="Too many authentication attempts. Try again later.")

async def _record_failed_attempt(db: AsyncSession, key: str):
    now = datetime.utcnow()
    expired = AdminAuthAttempt.window_started_at < now - RATE_LIMIT_WINDOW
    stmt = pg_insert(AdminAuthAttempt).values(key_hash=key, window_started_at=now, attempts=1)
    stmt = stmt.on_conflict_do_update(
        index_elements=[AdminAuthAttempt.key_hash],
        set_={
            "attempts": case((expired, 1), else_=AdminAuthAttempt.attempts + 1),
            "window_started_at": case((expired, now), else_=AdminAuthAttempt.window_started_at),
        },
    )
    await db.execute(stmt)
    await db.commit()
    await _check_rate_limit(db, key)

async def _clear_attempts(db: AsyncSession, key: str):
    await db.execute(delete(AdminAuthAttempt).where(AdminAuthAttempt.key_hash == key))
    await db.commit()

async def _admin_for_credentials(data: AdminCredentials, request: Request, db: AsyncSession) -> tuple[User, str]:
    email = str(data.email).strip().lower()
    key = _attempt_key(email, request)
    await _check_rate_limit(db, key)
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()
    if not user or not user.is_active or user.role not in ADMIN_ROLES or not verify_password(data.password, user.password_hash):
        await _record_failed_attempt(db, key)
        raise HTTPException(status_code=401, detail="Invalid administrator credentials")
    return user, key

def _matched_totp_step(secret: str, code: str) -> int | None:
    totp = pyotp.TOTP(secret)
    current = int(time.time() // totp.interval)
    for step in (current - 1, current, current + 1):
        if step > 0 and totp.verify(code, for_time=step * totp.interval, valid_window=0):
            return step
    return None

@router.post("/enroll/start")
async def enroll_start(data: AdminCredentials, request: Request, db: AsyncSession = Depends(get_db)):
    user, attempt_key = await _admin_for_credentials(data, request, db)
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
    await _clear_attempts(db, attempt_key)
    uri = pyotp.TOTP(secret).provisioning_uri(name=user.email, issuer_name="BALKAN EVENTS Admin")
    return {"secret": secret, "otpauth_uri": uri, "message": "Skenirajte QR kod u autentifikacijskoj aplikaciji i potvrdite kod."}

@router.post("/enroll/verify")
async def enroll_verify(data: AdminEnrollVerify, request: Request, db: AsyncSession = Depends(get_db)):
    user, attempt_key = await _admin_for_credentials(data, request, db)
    credential = await db.get(AdminMFACredential, user.id)
    if not credential or credential.is_enabled:
        raise HTTPException(status_code=409, detail="MFA enrollment is not pending")
    try:
        secret = _fernet().decrypt(credential.secret_encrypted.encode()).decode()
    except (InvalidToken, ValueError):
        raise HTTPException(status_code=503, detail="Stored MFA credential cannot be decrypted")
    matched_step = _matched_totp_step(secret, data.code)
    if matched_step is None:
        await _record_failed_attempt(db, attempt_key)
        raise HTTPException(status_code=401, detail="Invalid verification code")
    credential.is_enabled = True
    credential.last_totp_step = matched_step
    recovery_codes = [secrets.token_hex(16).upper() for _ in range(10)]
    await db.execute(delete(AdminMFARecoveryCode).where(AdminMFARecoveryCode.user_id == user.id))
    db.add_all([
        AdminMFARecoveryCode(
            user_id=user.id,
            code_hash=hashlib.sha256(code.encode("ascii")).hexdigest(),
        )
        for code in recovery_codes
    ])
    await db.commit()
    await _clear_attempts(db, attempt_key)
    return {
        "mfa_enabled": True,
        "recovery_codes": ["-".join(code[i:i + 4] for i in range(0, len(code), 4)) for code in recovery_codes],
        "message": "MFA je aktiviran. Recovery kodove sačuvajte izvan ovog uređaja; prikazuju se samo jednom.",
    }

@router.post("/login", response_model=TokenResponse)
async def admin_login(data: AdminLogin, request: Request, db: AsyncSession = Depends(get_db)):
    user, attempt_key = await _admin_for_credentials(data, request, db)
    credential = await db.get(AdminMFACredential, user.id)
    if not credential or not credential.is_enabled:
        raise HTTPException(status_code=403, detail="Admin MFA enrollment is required")
    if bool(data.code) == bool(data.recovery_code):
        await _record_failed_attempt(db, attempt_key)
        raise HTTPException(status_code=401, detail="Invalid administrator credentials")

    if data.recovery_code:
        normalized_code = data.recovery_code.replace("-", "").upper()
        code_hash = hashlib.sha256(normalized_code.encode("ascii")).hexdigest()
        consumed = await db.execute(
            delete(AdminMFARecoveryCode)
            .where(
                AdminMFARecoveryCode.user_id == user.id,
                AdminMFARecoveryCode.code_hash == code_hash,
            )
            .returning(AdminMFARecoveryCode.code_hash)
        )
        if consumed.scalar_one_or_none() is None:
            await db.rollback()
            await _record_failed_attempt(db, attempt_key)
            raise HTTPException(status_code=401, detail="Invalid administrator credentials")
    else:
        try:
            secret = _fernet().decrypt(credential.secret_encrypted.encode()).decode()
        except (InvalidToken, ValueError):
            raise HTTPException(status_code=503, detail="Stored MFA credential cannot be decrypted")
        matched_step = _matched_totp_step(secret, data.code)
        if matched_step is None:
            await _record_failed_attempt(db, attempt_key)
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
            await _record_failed_attempt(db, attempt_key)
            raise HTTPException(status_code=401, detail="Invalid administrator credentials")
    await db.commit()
    await _clear_attempts(db, attempt_key)
    return await _issue_tokens(user, db, admin_mfa_verified=True)


@router.post("/reset")
async def reset_admin_mfa(
    data: AdminMFAReset,
    request: Request,
    current_user: User = Depends(require_role(UserRole.SUPERADMIN)),
    db: AsyncSession = Depends(get_db),
):
    attempt_key = _attempt_key(current_user.email, request)
    await _check_rate_limit(db, attempt_key)
    if data.target_user_id == current_user.id:
        raise HTTPException(status_code=400, detail="A Super Admin cannot reset their own MFA")
    target = await db.get(User, data.target_user_id)
    if not target or not target.is_active or target.role not in ADMIN_ROLES:
        raise HTTPException(status_code=404, detail="Target administrator not found")
    own_credential = await db.get(AdminMFACredential, current_user.id)
    if not own_credential or not own_credential.is_enabled:
        raise HTTPException(status_code=403, detail="Super Admin MFA is required")
    try:
        own_secret = _fernet().decrypt(own_credential.secret_encrypted.encode()).decode()
    except (InvalidToken, ValueError):
        raise HTTPException(status_code=503, detail="Stored MFA credential cannot be decrypted")
    matched_step = _matched_totp_step(own_secret, data.code)
    if matched_step is None:
        await _record_failed_attempt(db, attempt_key)
        raise HTTPException(status_code=401, detail="Invalid step-up verification code")
    consumed_step = await db.execute(
        update(AdminMFACredential)
        .where(
            AdminMFACredential.user_id == current_user.id,
            AdminMFACredential.is_enabled.is_(True),
            AdminMFACredential.last_totp_step < matched_step,
        )
        .values(last_totp_step=matched_step, updated_at=datetime.utcnow())
    )
    if consumed_step.rowcount != 1:
        await db.rollback()
        await _record_failed_attempt(db, attempt_key)
        raise HTTPException(status_code=401, detail="Verification code has already been used")
    await db.execute(delete(AdminMFARecoveryCode).where(AdminMFARecoveryCode.user_id == target.id))
    await db.execute(delete(AdminMFACredential).where(AdminMFACredential.user_id == target.id))
    await db.execute(
        update(RefreshToken)
        .where(RefreshToken.user_id == target.id, RefreshToken.is_revoked.is_(False))
        .values(is_revoked=True)
    )
    db.add(AuditLog(
        user_id=current_user.id,
        action="admin_mfa_reset",
        entity_type="user",
        entity_id=target.id,
        details={"target_email": target.email, "reason": data.reason.strip()},
        ip_address=request.client.host if request.client else None,
    ))
    await db.commit()
    await _clear_attempts(db, attempt_key)
    return {"mfa_reset": True, "target_user_id": target.id, "message": "Admin MFA reset. The administrator must enroll again."}
