import uuid
from datetime import datetime

from sqlalchemy import String, Boolean, DateTime, Float, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Shop(Base):
    __tablename__ = "shops"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    slug: Mapped[str] = mapped_column(String(80), unique=True, nullable=False, index=True)
    email: Mapped[str] = mapped_column(String(254), unique=True, nullable=False)
    phone: Mapped[str] = mapped_column(String(20), nullable=False)
    city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    pix_key: Mapped[str | None] = mapped_column(String(140), nullable=True)
    zip_code: Mapped[str | None] = mapped_column(String(9), nullable=True)
    street: Mapped[str | None] = mapped_column(String(200), nullable=True)
    number: Mapped[str | None] = mapped_column(String(20), nullable=True)
    neighborhood: Mapped[str | None] = mapped_column(String(120), nullable=True)
    state: Mapped[str | None] = mapped_column(String(2), nullable=True)
    complement: Mapped[str | None] = mapped_column(String(200), nullable=True)
    pickup_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    base_delivery_fee: Mapped[float | None] = mapped_column(Float, nullable=True)
    price_per_km: Mapped[float | None] = mapped_column(Float, nullable=True)
    max_delivery_distance_km: Mapped[float | None] = mapped_column(Float, nullable=True)
    hashed_password: Mapped[str] = mapped_column(String, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    products: Mapped[list["Product"]] = relationship("Product", back_populates="shop", lazy="dynamic")
    orders: Mapped[list["Order"]] = relationship("Order", back_populates="shop", lazy="dynamic")
    categories: Mapped[list["ShopCategory"]] = relationship("ShopCategory", back_populates="shop")
