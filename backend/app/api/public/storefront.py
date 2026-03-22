from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.shop import Shop
from app.schemas.shop import ShopPublicResponse, DeliveryFeeResponse
from app.schemas.product import PublicProductResponse
from app.services import product_service, delivery_service
from app.services.geocoding_service import GeocodingService

geocoding_service = GeocodingService()

router = APIRouter(prefix="/api/public", tags=["public"])


@router.get("/{shop_slug}", response_model=ShopPublicResponse)
def get_shop_info(shop_slug: str, db: Session = Depends(get_db)):
    shop = _find_active_shop_by_slug(shop_slug, db)
    return shop


@router.get("/{shop_slug}/products", response_model=list[PublicProductResponse])
def list_storefront_products(shop_slug: str, db: Session = Depends(get_db)):
    shop = _find_active_shop_by_slug(shop_slug, db)
    return product_service.list_active_products_for_storefront(shop.id, db)


@router.get("/{shop_slug}/delivery-fee", response_model=DeliveryFeeResponse)
def get_delivery_fee(shop_slug: str, zip_code: str, db: Session = Depends(get_db)):
    shop = _find_active_shop_by_slug(shop_slug, db)
    dest_coords = geocoding_service.get_coordinates_from_address({"zip_code": zip_code})
    if dest_coords is None:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Não foi possível localizar o CEP informado.")
    dest_lat, dest_lng = dest_coords
    try:
        fee = delivery_service.calculate_delivery_fee(
            shop.latitude,
            shop.longitude,
            shop.base_delivery_fee or 0,
            shop.price_per_km or 0,
            shop.max_delivery_distance_km or 0,
            dest_lat,
            dest_lng,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))
    return {"fee": fee}


def _find_active_shop_by_slug(slug: str, db: Session) -> Shop:
    shop = db.query(Shop).filter(Shop.slug == slug, Shop.is_active == True).first()
    if shop is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Loja não encontrada.")
    return shop
