"""add shop_categories and category_id to products

Revision ID: 0011_add_shop_categories
Revises: 0010_add_delivery_fee_to_orders
Create Date: 2026-03-24

"""
from alembic import op
import sqlalchemy as sa

revision = '0011_add_shop_categories'
down_revision = '0010_add_delivery_fee_to_orders'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'shop_categories',
        sa.Column('id', sa.String(), nullable=False),
        sa.Column('shop_id', sa.String(), sa.ForeignKey('shops.id'), nullable=False),
        sa.Column('name', sa.String(80), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_shop_categories_shop_id', 'shop_categories', ['shop_id'])
    op.add_column('products', sa.Column('category_id', sa.String(), sa.ForeignKey('shop_categories.id'), nullable=True))


def downgrade() -> None:
    op.drop_column('products', 'category_id')
    op.drop_index('ix_shop_categories_shop_id', table_name='shop_categories')
    op.drop_table('shop_categories')
