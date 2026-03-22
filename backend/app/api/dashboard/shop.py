import logging

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.security import get_current_shop
from app.database import get_db
from app.models.shop import Shop
from app.schemas.shop import ShopSettingsResponse, ShopSettingsUpdateRequest
from app.services.geocoding_service import address_fields_changed, geocoding_service

logger = logging.getLogger(__name__)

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
    updated = data.model_dump(exclude_unset=True)
    for field, value in updated.items():
        setattr(current_shop, field, value)

    if address_fields_changed(set(updated.keys())):
        _update_coordinates(current_shop)

    db.commit()
    db.refresh(current_shop)
    return _to_response(current_shop)


def _update_coordinates(shop: Shop) -> None:
    address = {
        "street": shop.street or "",
        "number": shop.number or "",
        "neighborhood": shop.neighborhood or "",
        "city": shop.city or "",
        "state": shop.state or "",
        "zip_code": shop.zip_code or "",
    }
    result = geocoding_service.get_coordinates_from_address(address)
    if result is not None:
        shop.latitude, shop.longitude = result
    else:
        logger.warning("Geocoding failed for shop %s; coordinates not updated.", shop.id)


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
        latitude=shop.latitude,
        longitude=shop.longitude,
        base_delivery_fee=shop.base_delivery_fee,
        price_per_km=shop.price_per_km,
        max_delivery_distance_km=shop.max_delivery_distance_km,
        product_count=shop.products.count(),
    )
