from decimal import Decimal
from datetime import datetime, date, time

from pydantic import BaseModel, Field

from app.models.order import OrderStatus, PaymentStatus, OrderType


class OrderItemRequest(BaseModel):
    product_id: str
    quantity: int = Field(..., ge=1)


class OrderCreateRequest(BaseModel):
    order_type: OrderType
    delivery_date: date
    delivery_time: time
    delivery_address: str | None = Field(None, max_length=500)
    sender_name: str = Field(..., min_length=1, max_length=120)
    sender_phone: str = Field(..., min_length=8, max_length=20)
    receiver_name: str | None = Field(None, max_length=120)
    receiver_phone: str | None = Field(None, max_length=20)
    card_message: str | None = Field(None, max_length=500)
    items: list[OrderItemRequest] = Field(..., min_length=1)


class OrderStatusUpdateRequest(BaseModel):
    status: OrderStatus


class PaymentStatusUpdateRequest(BaseModel):
    payment_status: PaymentStatus


class OrderItemResponse(BaseModel):
    id: str
    product_id: str
    product_name: str
    product_price: Decimal
    quantity: int
    subtotal: Decimal

    model_config = {"from_attributes": True}


class OrderResponse(BaseModel):
    id: str
    shop_id: str
    order_number: int
    status: OrderStatus
    payment_status: PaymentStatus
    order_type: OrderType
    delivery_date: date
    delivery_time: time
    delivery_address: str | None
    sender_name: str
    sender_phone: str | None
    receiver_name: str | None
    receiver_phone: str | None
    card_message: str | None
    payment_proof_path: str | None
    total_amount: Decimal
    items: list[OrderItemResponse]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class OrderListResponse(BaseModel):
    id: str
    order_number: int
    status: OrderStatus
    payment_status: PaymentStatus
    order_type: OrderType
    delivery_date: date
    delivery_time: time
    receiver_name: str | None
    total_amount: Decimal
    created_at: datetime

    model_config = {"from_attributes": True}
