from decimal import Decimal
from datetime import datetime, date, time

from pydantic import BaseModel, ConfigDict, Field, model_validator
from typing import Self

from app.models.order import OrderStatus, PaymentStatus, OrderType


class OrderItemRequest(BaseModel):
    product_id: str
    quantity: int = Field(..., ge=1)


class OrderCreateRequest(BaseModel):
    order_type: OrderType
    delivery_date: date
    delivery_time: time
    delivery_zip_code: str | None = Field(None, max_length=9)
    delivery_street: str | None = Field(None, max_length=200)
    delivery_number: str | None = Field(None, max_length=20)
    delivery_neighborhood: str | None = Field(None, max_length=120)
    delivery_city: str | None = Field(None, max_length=120)
    delivery_state: str | None = Field(None, max_length=2)
    delivery_complement: str | None = Field(None, max_length=200)
    delivery_notes: str | None = Field(None, max_length=500)
    sender_name: str = Field(..., min_length=1, max_length=120)
    sender_phone: str = Field(..., min_length=8, max_length=20)
    receiver_name: str | None = Field(None, max_length=120)
    receiver_phone: str | None = Field(None, max_length=20)
    card_message: str | None = Field(None, max_length=500)
    items: list[OrderItemRequest] = Field(..., min_length=1)

    @model_validator(mode='after')
    def require_address_fields_for_delivery(self) -> Self:
        if self.order_type != OrderType.DELIVERY:
            return self
        required = {
            'CEP': self.delivery_zip_code,
            'Rua': self.delivery_street,
            'Número': self.delivery_number,
            'Bairro': self.delivery_neighborhood,
            'Cidade': self.delivery_city,
            'Estado': self.delivery_state,
        }
        missing = [label for label, value in required.items() if not value]
        if missing:
            fields = ', '.join(missing)
            raise ValueError(
                f"Campos obrigatórios para entrega não informados: {fields}."
            )
        return self


class OrderStatusUpdateRequest(BaseModel):
    status: OrderStatus


class PaymentStatusUpdateRequest(BaseModel):
    payment_status: PaymentStatus


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    product_id: str
    product_name: str
    product_price: Decimal
    quantity: int
    subtotal: Decimal


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    shop_id: str
    order_number: int
    status: OrderStatus
    payment_status: PaymentStatus
    order_type: OrderType
    delivery_date: date
    delivery_time: time
    delivery_zip_code: str | None
    delivery_street: str | None
    delivery_number: str | None
    delivery_neighborhood: str | None
    delivery_city: str | None
    delivery_state: str | None
    delivery_complement: str | None
    delivery_notes: str | None
    sender_name: str
    sender_phone: str | None
    receiver_name: str | None
    receiver_phone: str | None
    card_message: str | None
    payment_proof_path: str | None
    delivery_fee: Decimal | None
    total_amount: Decimal
    items: list[OrderItemResponse]
    created_at: datetime
    updated_at: datetime


class OrderListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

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
