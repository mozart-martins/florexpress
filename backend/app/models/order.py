import uuid
from datetime import datetime, date, time
from decimal import Decimal

from sqlalchemy import String, DateTime, Date, Time, Numeric, ForeignKey, func, Text, Enum as SAEnum, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum

from app.database import Base


class OrderStatus(str, enum.Enum):
    NEW = "NEW"
    PREPARING = "PREPARING"
    OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY"
    DELIVERED = "DELIVERED"
    CANCELLED = "CANCELLED"


class PaymentStatus(str, enum.Enum):
    PENDING = "PENDING"
    PAID = "PAID"


class OrderType(str, enum.Enum):
    DELIVERY = "DELIVERY"
    PICKUP = "PICKUP"


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    shop_id: Mapped[str] = mapped_column(String, ForeignKey("shops.id"), nullable=False, index=True)
    order_number: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[OrderStatus] = mapped_column(SAEnum(OrderStatus), default=OrderStatus.NEW, nullable=False, index=True)
    payment_status: Mapped[PaymentStatus] = mapped_column(SAEnum(PaymentStatus), default=PaymentStatus.PENDING, nullable=False)
    order_type: Mapped[OrderType] = mapped_column(SAEnum(OrderType), default=OrderType.DELIVERY, nullable=False)
    delivery_date: Mapped[date] = mapped_column(Date, nullable=False)
    delivery_time: Mapped[time] = mapped_column(Time, nullable=False)
    delivery_zip_code: Mapped[str | None] = mapped_column(String(9), nullable=True)
    delivery_street: Mapped[str | None] = mapped_column(String(200), nullable=True)
    delivery_number: Mapped[str | None] = mapped_column(String(20), nullable=True)
    delivery_neighborhood: Mapped[str | None] = mapped_column(String(120), nullable=True)
    delivery_city: Mapped[str | None] = mapped_column(String(120), nullable=True)
    delivery_state: Mapped[str | None] = mapped_column(String(2), nullable=True)
    delivery_complement: Mapped[str | None] = mapped_column(String(200), nullable=True)
    delivery_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    sender_name: Mapped[str] = mapped_column(String(120), nullable=False)
    sender_phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    receiver_name: Mapped[str] = mapped_column(String(120), nullable=True)
    receiver_phone: Mapped[str] = mapped_column(String(20), nullable=True)
    card_message: Mapped[str] = mapped_column(Text, nullable=True)
    payment_proof_path: Mapped[str] = mapped_column(String, nullable=True)
    delivery_fee: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    total_amount: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    shop: Mapped["Shop"] = relationship("Shop", back_populates="orders")
    items: Mapped[list["OrderItem"]] = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
