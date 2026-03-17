"""refactor delivery_address into structured address fields

Revision ID: 0006
Revises: 0005
Create Date: 2026-03-16

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0006"
down_revision: Union[str, None] = "0005"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("orders", sa.Column("delivery_zip_code", sa.String(9), nullable=True))
    op.add_column("orders", sa.Column("delivery_street", sa.String(200), nullable=True))
    op.add_column("orders", sa.Column("delivery_number", sa.String(20), nullable=True))
    op.add_column("orders", sa.Column("delivery_neighborhood", sa.String(120), nullable=True))
    op.add_column("orders", sa.Column("delivery_city", sa.String(120), nullable=True))
    op.add_column("orders", sa.Column("delivery_state", sa.String(2), nullable=True))
    op.add_column("orders", sa.Column("delivery_complement", sa.String(200), nullable=True))
    op.add_column("orders", sa.Column("delivery_notes", sa.Text, nullable=True))

    op.execute(
        "UPDATE orders SET delivery_notes = delivery_address WHERE delivery_address IS NOT NULL"
    )

    op.drop_column("orders", "delivery_address")


def downgrade() -> None:
    op.add_column("orders", sa.Column("delivery_address", sa.String(500), nullable=True))

    op.drop_column("orders", "delivery_notes")
    op.drop_column("orders", "delivery_complement")
    op.drop_column("orders", "delivery_state")
    op.drop_column("orders", "delivery_city")
    op.drop_column("orders", "delivery_neighborhood")
    op.drop_column("orders", "delivery_number")
    op.drop_column("orders", "delivery_street")
    op.drop_column("orders", "delivery_zip_code")
