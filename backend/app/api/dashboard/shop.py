from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.security import get_current_shop
from app.database import get_db
from app.models.shop import Shop
from app.schemas.shop import ShopSettingsResponse, ShopSettingsUpdateRequest

router = APIRouter(prefix="/api/dashboard/shop", tags=["dashboard-shop"])


@router.get("", response_model=ShopSettingsResponse)
def get_shop_settings(
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return _to_response(current_shop)


@router.patch("", response_model=ShopSettingsResponse)
def update_shop_settings(
    data: ShopSettingsUpdateRequest,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(current_shop, field, value)
    db.commit()
    db.refresh(current_shop)
    return _to_response(current_shop)


def _to_response(shop: Shop) -> ShopSettingsResponse:
    return ShopSettingsResponse(
        id=shop.id,
        name=shop.name,
        slug=shop.slug,
        phone=shop.phone,
        pix_key=shop.pix_key,
        city=shop.city,
        zip_code=shop.zip_code,
        street=shop.street,
        number=shop.number,
        neighborhood=shop.neighborhood,
        state=shop.state,
        complement=shop.complement,
        pickup_notes=shop.pickup_notes,
        product_count=shop.products.count(),
    )
