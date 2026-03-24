from decimal import Decimal
from datetime import date

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import select, func
from sqlalchemy.orm import Session, selectinload

from app.models.order import Order, OrderStatus, PaymentStatus, OrderType
from app.models.order_item import OrderItem
from app.models.product import Product
from app.models.shop import Shop
from app.schemas.order import OrderCreateRequest, OrderStatusUpdateRequest, PaymentStatusUpdateRequest
from app.services import file_storage, delivery_service
from app.services.geocoding_service import geocoding_service


def list_shop_orders(
    shop_id: str,
    db: Session,
    order_status: OrderStatus | None = None,
    payment_status: PaymentStatus | None = None,
    delivery_date: date | None = None,
) -> list[Order]:
    query = (
        db.query(Order)
        .filter(Order.shop_id == shop_id)
        .order_by(Order.created_at.desc())
    )
    if order_status is not None:
        query = query.filter(Order.status == order_status)
    if payment_status is not None:
        query = query.filter(Order.payment_status == payment_status)
    if delivery_date is not None:
        query = query.filter(Order.delivery_date == delivery_date)
    return query.all()


def get_order_detail(shop_id: str, order_id: str, db: Session) -> Order:
    order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order_id, Order.shop_id == shop_id)
        .first()
    )
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pedido não encontrado.")
    return order


def create_order(shop: Shop, data: OrderCreateRequest, payment_proof: UploadFile | None, db: Session) -> Order:
    products_by_id = _load_and_validate_products(shop.id, data, db)
    order = _build_order(shop, data, products_by_id, db)

    if payment_proof is not None:
        order.payment_proof_path = file_storage.save_upload("payment_proofs", payment_proof)

    _decrement_stock_for_all_items(data, products_by_id, db)
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def update_order_status(shop_id: str, order_id: str, data: OrderStatusUpdateRequest, db: Session) -> Order:
    order = _get_owned_order(shop_id, order_id, db)
    order.status = data.status
    db.commit()
    db.refresh(order)
    return order


def update_payment_status(shop_id: str, order_id: str, data: PaymentStatusUpdateRequest, db: Session) -> Order:
    order = _get_owned_order(shop_id, order_id, db)
    order.payment_status = data.payment_status
    db.commit()
    db.refresh(order)
    return order


def _load_and_validate_products(shop_id: str, data: OrderCreateRequest, db: Session) -> dict[str, Product]:
    requested_ids = {item.product_id for item in data.items}
    products = (
        db.query(Product)
        .filter(
            Product.id.in_(requested_ids),
            Product.shop_id == shop_id,
            Product.is_active == True,
            Product.is_deleted == False,
        )
        .with_for_update()
        .all()
    )
    products_by_id = {p.id: p for p in products}
    _assert_all_products_found(requested_ids, products_by_id)
    _assert_all_products_have_stock(data, products_by_id)
    return products_by_id


def _assert_all_products_found(requested_ids: set, products_by_id: dict) -> None:
    missing = requested_ids - products_by_id.keys()
    if missing:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Um ou mais produtos não estão disponíveis.",
        )


def _assert_all_products_have_stock(data: OrderCreateRequest, products_by_id: dict[str, Product]) -> None:
    for item in data.items:
        product = products_by_id[item.product_id]
        if product.stock < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Estoque insuficiente para o produto '{product.name}'.",
            )


def _build_order(shop: Shop, data: OrderCreateRequest, products_by_id: dict[str, Product], db: Session) -> Order:
    order_number = _next_order_number(shop.id, db)
    order_items = _build_order_items(data, products_by_id)
    fee = _calculate_delivery_fee(shop, data)
    total = sum(item.subtotal for item in order_items) + (fee or Decimal("0.00"))

    order = Order(
        shop_id=shop.id,
        order_number=order_number,
        order_type=data.order_type,
        delivery_date=data.delivery_date,
        delivery_time=data.delivery_time,
        delivery_zip_code=data.delivery_zip_code,
        delivery_street=data.delivery_street,
        delivery_number=data.delivery_number,
        delivery_neighborhood=data.delivery_neighborhood,
        delivery_city=data.delivery_city,
        delivery_state=data.delivery_state,
        delivery_complement=data.delivery_complement,
        delivery_notes=data.delivery_notes,
        sender_name=data.sender_name,
        sender_phone=data.sender_phone,
        receiver_name=data.receiver_name,
        receiver_phone=data.receiver_phone,
        card_message=data.card_message,
        delivery_fee=fee,
        total_amount=total,
        items=order_items,
    )
    return order


def _build_order_items(data: OrderCreateRequest, products_by_id: dict[str, Product]) -> list[OrderItem]:
    return [
        OrderItem(
            product_id=item.product_id,
            product_name=products_by_id[item.product_id].name,
            product_price=products_by_id[item.product_id].price,
            quantity=item.quantity,
            subtotal=products_by_id[item.product_id].price * item.quantity,
        )
        for item in data.items
    ]


def _decrement_stock_for_all_items(data: OrderCreateRequest, products_by_id: dict[str, Product], db: Session) -> None:
    for item in data.items:
        products_by_id[item.product_id].stock -= item.quantity


def _next_order_number(shop_id: str, db: Session) -> int:
    result = db.execute(
        select(func.coalesce(func.max(Order.order_number), 0)).where(Order.shop_id == shop_id)
    )
    return result.scalar() + 1


def _get_owned_order(shop_id: str, order_id: str, db: Session) -> Order:
    order = db.query(Order).filter(Order.id == order_id, Order.shop_id == shop_id).first()
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pedido não encontrado.")
    return order


def _calculate_delivery_fee(shop: Shop, data: OrderCreateRequest) -> Decimal | None:
    if data.order_type != OrderType.DELIVERY:
        return None
    if not all([shop.latitude, shop.longitude, data.delivery_zip_code]):
        return None
    coords = geocoding_service.get_coordinates_from_address({"zip_code": data.delivery_zip_code})
    if coords is None:
        return None
    try:
        fee = delivery_service.calculate_delivery_fee(
            shop.latitude,
            shop.longitude,
            shop.base_delivery_fee or 0,
            shop.price_per_km or 0,
            shop.max_delivery_distance_km or 0,
            *coords,
        )
        return Decimal(str(fee))
    except ValueError:
        return None
