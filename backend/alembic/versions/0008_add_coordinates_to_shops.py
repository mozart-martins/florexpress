"""add latitude and longitude to shops

Revision ID: 0008
Revises: 0007
Create Date: 2026-03-19

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0008"
down_revision: Union[str, None] = "0007"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("shops", sa.Column("latitude", sa.Float, nullable=True))
    op.add_column("shops", sa.Column("longitude", sa.Float, nullable=True))


def downgrade() -> None:
    op.drop_column("shops", "longitude")
    op.drop_column("shops", "latitude")
