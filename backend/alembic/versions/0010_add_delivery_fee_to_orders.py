"""add delivery_fee to orders

Revision ID: 0010_add_delivery_fee_to_orders
Revises: 0009
Create Date: 2026-03-23

"""
from alembic import op
import sqlalchemy as sa

revision = '0010_add_delivery_fee_to_orders'
down_revision = '0009'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('orders', sa.Column('delivery_fee', sa.Numeric(10, 2), nullable=True))


def downgrade() -> None:
    op.drop_column('orders', 'delivery_fee')
