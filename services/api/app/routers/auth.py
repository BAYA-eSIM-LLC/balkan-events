from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta
from app.database import get_db
from app.models.user import User, ADMIN_ROLES
from app.models.refresh_token import RefreshToken
from app.security import hash_password, verify_password, create_access_token, create_refresh_token, hash_refresh_token

router = APIRouter(prefix="/auth", tags=["auth"])

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RefreshRequest(BaseModel):
    refresh_token: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

REFRESH_EXPIRE_DAYS = 7

async def _issue_tokens(user: User, db: AsyncSession, admin_mfa_verified: bool = False) -> TokenResponse:
    access = create_access_token({"sub": str(user.id), "role": user.role, "admin_mfa_verified": bool(admin_mfa_verified)})
    raw_refresh, token_hash = create_refresh_token()
    expires = datetime.utcnow() + timedelta(days=REFRESH_EXPIRE_DAYS)
    rt = RefreshToken(user_id=user.id, token_hash=token_hash, expires_at=expires, admin_mfa_verified=admin_mfa_verified)
    db.add(rt)
    await db.commit()
    return TokenResponse(access_token=access, refresh_token=raw_refresh)

@router.post("/register", response_model=TokenResponse)
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    email = str(data.email).strip().lower()
    result = await db.execute(select(User).where(User.email == email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(email=str(data.email).strip().lower(), password_hash=hash_password(data.password), full_name=data.full_name.strip())
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return await _issue_tokens(user, db)

@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    email = str(data.email).strip().lower()
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if user.role in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Administrators must use /admin/auth/login with MFA")
    return await _issue_tokens(user, db)

@router.post("/refresh", response_model=TokenResponse)
async def refresh(data: RefreshRequest, db: AsyncSession = Depends(get_db)):
    token_hash = hash_refresh_token(data.refresh_token)
    result = await db.execute(
        select(RefreshToken).where(RefreshToken.token_hash == token_hash).with_for_update()
    )
    rt = result.scalar_one_or_none()
    if not rt or rt.is_revoked or rt.expires_at < datetime.utcnow():
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
    # Rotate: revoke old, issue new
    rt.is_revoked = True
    user = await db.get(User, rt.user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User inactive")
    if user.role in ADMIN_ROLES and not rt.admin_mfa_verified:
        rt.is_revoked = True
        await db.commit()
        raise HTTPException(status_code=401, detail="Admin session requires MFA re-authentication")
    mfa_verified = bool(rt.admin_mfa_verified)
    await db.commit()
    return await _issue_tokens(user, db, admin_mfa_verified=mfa_verified)

@router.post("/logout")
async def logout(data: RefreshRequest, db: AsyncSession = Depends(get_db)):
    token_hash = hash_refresh_token(data.refresh_token)
    result = await db.execute(
        select(RefreshToken).where(RefreshToken.token_hash == token_hash)
    )
    rt = result.scalar_one_or_none()
    if rt:
        rt.is_revoked = True
        await db.commit()
    return {"status": "logged out"}
