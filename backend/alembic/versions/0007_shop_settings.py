"""add shop settings fields

Revision ID: 0007
Revises: 0006
Create Date: 2026-03-17

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0007"
down_revision: Union[str, None] = "0006"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column("shops", "pix_key", existing_type=sa.String(140), nullable=True)
    op.add_column("shops", sa.Column("zip_code", sa.String(9), nullable=True))
    op.add_column("shops", sa.Column("street", sa.String(200), nullable=True))
    op.add_column("shops", sa.Column("number", sa.String(20), nullable=True))
    op.add_column("shops", sa.Column("neighborhood", sa.String(120), nullable=True))
    op.add_column("shops", sa.Column("state", sa.String(2), nullable=True))
    op.add_column("shops", sa.Column("complement", sa.String(200), nullable=True))
    op.add_column("shops", sa.Column("pickup_notes", sa.Text, nullable=True))


def downgrade() -> None:
    op.drop_column("shops", "pickup_notes")
    op.drop_column("shops", "complement")
    op.drop_column("shops", "state")
    op.drop_column("shops", "neighborhood")
    op.drop_column("shops", "number")
    op.drop_column("shops", "street")
    op.drop_column("shops", "zip_code")
    op.alter_column("shops", "pix_key", existing_type=sa.String(140), nullable=False)
