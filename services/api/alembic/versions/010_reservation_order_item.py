"""Associate ticket reservations with their exact order item.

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
    op.add_column(
        "reservations",
        sa.Column("order_item_id", sa.Integer(), nullable=True),
    )
    op.create_foreign_key(
        "fk_reservations_order_item",
        "reservations",
        "order_items",
        ["order_item_id"],
        ["id"],
    )
    op.create_index(
        "ix_reservations_order_item",
        "reservations",
        ["order_item_id"],
        unique=True,
    )


def downgrade():
    op.drop_index("ix_reservations_order_item", table_name="reservations")
    op.drop_constraint("fk_reservations_order_item", "reservations", type_="foreignkey")
    op.drop_column("reservations", "order_item_id")
