"""merge heads

Revision ID: 246ffb8c915a
Revises: 0003, 73e51bf72110
Create Date: 2026-03-11 15:08:14.675630

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '246ffb8c915a'
down_revision: Union[str, None] = ('0003', '73e51bf72110')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
