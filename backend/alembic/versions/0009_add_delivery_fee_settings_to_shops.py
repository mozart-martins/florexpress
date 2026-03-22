"""add delivery fee settings to shops

Revision ID: 0009
Revises: 0008
Create Date: 2026-03-22

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0009"
down_revision: Union[str, None] = "0008"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("shops", sa.Column("base_delivery_fee", sa.Float, nullable=True))
    op.add_column("shops", sa.Column("price_per_km", sa.Float, nullable=True))
    op.add_column("shops", sa.Column("max_delivery_distance_km", sa.Float, nullable=True))


def downgrade() -> None:
    op.drop_column("shops", "max_delivery_distance_km")
    op.drop_column("shops", "price_per_km")
    op.drop_column("shops", "base_delivery_fee")
