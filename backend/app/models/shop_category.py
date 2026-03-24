import uuid

from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

DEFAULT_CATEGORIES = ["Rosas", "Buquê", "Arranjos"]


class ShopCategory(Base):
    __tablename__ = "shop_categories"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    shop_id: Mapped[str] = mapped_column(String, ForeignKey("shops.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(80), nullable=False)

    shop: Mapped["Shop"] = relationship("Shop", back_populates="categories")
    products: Mapped[list["Product"]] = relationship("Product", back_populates="category")
