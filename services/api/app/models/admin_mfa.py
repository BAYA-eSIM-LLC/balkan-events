from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, BigInteger, ForeignKey
from app.database import Base

class AdminMFACredential(Base):
    __tablename__ = "admin_mfa_credentials"
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    secret_encrypted = Column(String(512), nullable=False)
    is_enabled = Column(Boolean, nullable=False, default=False, server_default="false")
    last_totp_step = Column(BigInteger, nullable=False, default=-1, server_default="-1")
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

class AdminAuthAttempt(Base):
    __tablename__ = "admin_auth_attempts"
    key_hash = Column(String(64), primary_key=True)
    window_started_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    attempts = Column(Integer, nullable=False, default=0)

class AdminMFARecoveryCode(Base):
    __tablename__ = "admin_mfa_recovery_codes"
    code_hash = Column(String(64), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
