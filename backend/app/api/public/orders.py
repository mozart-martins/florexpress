import json

from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.shop import Shop
from app.schemas.order import OrderCreateRequest, OrderResponse
from app.services import order_service, email_service

router = APIRouter(prefix="/api/public", tags=["public-orders"])


@router.post("/{shop_slug}/orders", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def place_order(
    shop_slug: str,
    order_data: str = Form(..., description="JSON com os dados do pedido"),
    payment_proof: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    shop = _find_active_shop_by_slug(shop_slug, db)
    parsed_order = _parse_order_data(order_data)
    order = order_service.create_order(shop.id, parsed_order, payment_proof, db)
    email_service.notify_florist_of_new_order(shop.email, order)
    return order


def _find_active_shop_by_slug(slug: str, db: Session) -> Shop:
    shop = db.query(Shop).filter(Shop.slug == slug, Shop.is_active == True).first()
    if shop is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Loja não encontrada.")
    return shop


def _parse_order_data(raw_json: str) -> OrderCreateRequest:
    try:
        return OrderCreateRequest.model_validate_json(raw_json)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Dados do pedido inválidos.",
        )
