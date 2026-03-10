from datetime import date

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.auth.security import get_current_shop
from app.database import get_db
from app.models.order import OrderStatus, PaymentStatus
from app.models.shop import Shop
from app.schemas.order import (
    OrderListResponse,
    OrderResponse,
    OrderStatusUpdateRequest,
    PaymentStatusUpdateRequest,
)
from app.services import order_service

router = APIRouter(prefix="/api/dashboard/orders", tags=["dashboard-orders"])


@router.get("", response_model=list[OrderListResponse])
def list_orders(
    order_status: OrderStatus | None = None,
    payment_status: PaymentStatus | None = None,
    delivery_date: date | None = None,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return order_service.list_shop_orders(current_shop.id, db, order_status, payment_status, delivery_date)


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: str,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return order_service.get_order_detail(current_shop.id, order_id, db)


@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: str,
    data: OrderStatusUpdateRequest,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return order_service.update_order_status(current_shop.id, order_id, data, db)


@router.patch("/{order_id}/payment", response_model=OrderResponse)
def update_payment_status(
    order_id: str,
    data: PaymentStatusUpdateRequest,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return order_service.update_payment_status(current_shop.id, order_id, data, db)
