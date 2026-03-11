"""add order_type to orders

Revision ID: 0004
Revises: 246ffb8c915a
Create Date: 2026-03-11

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0004"
down_revision: Union[str, None] = "246ffb8c915a"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("CREATE TYPE ordertype AS ENUM ('DELIVERY', 'PICKUP')")
    op.add_column(
        "orders",
        sa.Column(
            "order_type",
            sa.Enum("DELIVERY", "PICKUP", name="ordertype", create_type=False),
            nullable=False,
            server_default="DELIVERY",
        ),
    )


def downgrade() -> None:
    op.drop_column("orders", "order_type")
    op.execute("DROP TYPE ordertype")
