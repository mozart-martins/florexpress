"""add sender_phone to orders and make delivery fields nullable

Revision ID: 0003
Revises: 0002
Create Date: 2026-03-11

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0003"
down_revision: Union[str, None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("orders", sa.Column("sender_phone", sa.String(20), nullable=True, server_default=""))
    op.alter_column("orders", "delivery_address", existing_type=sa.String(500), nullable=True)
    op.alter_column("orders", "receiver_name", existing_type=sa.String(120), nullable=True)
    op.alter_column("orders", "receiver_phone", existing_type=sa.String(20), nullable=True)


def downgrade() -> None:
    op.alter_column("orders", "receiver_phone", existing_type=sa.String(20), nullable=False)
    op.alter_column("orders", "receiver_name", existing_type=sa.String(120), nullable=False)
    op.alter_column("orders", "delivery_address", existing_type=sa.String(500), nullable=False)
    op.drop_column("orders", "sender_phone")
