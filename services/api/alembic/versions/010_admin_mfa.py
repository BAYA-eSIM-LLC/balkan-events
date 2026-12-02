"""Admin MFA credentials

Revision ID: 010
Revises: 009
"""
from alembic import op
import sqlalchemy as sa

revision = "010"
down_revision = "009"
branch_labels = None
depends_on = None

def upgrade():
    op.create_table(
        "admin_mfa_credentials",
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("secret_encrypted", sa.String(length=512), nullable=False),
        sa.Column("is_enabled", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("last_totp_step", sa.BigInteger(), nullable=False, server_default="-1"),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )
    op.add_column("refresh_tokens", sa.Column("admin_mfa_verified", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.create_table(
        "admin_auth_attempts",
        sa.Column("key_hash", sa.String(length=64), primary_key=True),
        sa.Column("window_started_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("attempts", sa.Integer(), nullable=False, server_default="0"),
    )

def downgrade():
    op.drop_table("admin_auth_attempts")
    op.drop_column("refresh_tokens", "admin_mfa_verified")
    op.drop_table("admin_mfa_credentials")
