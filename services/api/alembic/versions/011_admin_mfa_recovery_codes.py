"""Admin MFA one-time recovery codes

Revision ID: 011
Revises: 010
"""
from alembic import op
import sqlalchemy as sa

revision = "011"
down_revision = "010"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "admin_mfa_recovery_codes",
        sa.Column("code_hash", sa.String(length=64), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_admin_mfa_recovery_user", "admin_mfa_recovery_codes", ["user_id"])


def downgrade():
    op.drop_index("ix_admin_mfa_recovery_user", table_name="admin_mfa_recovery_codes")
    op.drop_table("admin_mfa_recovery_codes")
