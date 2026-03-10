from decimal import Decimal
from datetime import datetime, date, time

from pydantic import BaseModel, Field

from app.models.order import OrderStatus, PaymentStatus


class OrderItemRequest(BaseModel):
    product_id: str
    quantity: int = Field(..., ge=1)


class OrderCreateRequest(BaseModel):
    delivery_date: date
    delivery_time: time
    delivery_address: str = Field(..., min_length=5, max_length=500)
    sender_name: str = Field(..., min_length=1, max_length=120)
    receiver_name: str = Field(..., min_length=1, max_length=120)
    receiver_phone: str = Field(..., min_length=8, max_length=20)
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
    delivery_date: date
    delivery_time: time
    delivery_address: str
    sender_name: str
    receiver_name: str
    receiver_phone: str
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
    delivery_date: date
    delivery_time: time
    receiver_name: str
    total_amount: Decimal
    created_at: datetime

    model_config = {"from_attributes": True}
