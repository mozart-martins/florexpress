from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.shop import Shop
from app.schemas.shop import ShopPublicResponse
from app.schemas.product import PublicProductResponse
from app.services import product_service

router = APIRouter(prefix="/api/public", tags=["public"])


@router.get("/{shop_slug}", response_model=ShopPublicResponse)
def get_shop_info(shop_slug: str, db: Session = Depends(get_db)):
    shop = _find_active_shop_by_slug(shop_slug, db)
    return shop


@router.get("/{shop_slug}/products", response_model=list[PublicProductResponse])
def list_storefront_products(shop_slug: str, db: Session = Depends(get_db)):
    shop = _find_active_shop_by_slug(shop_slug, db)
    return product_service.list_active_products_for_storefront(shop.id, db)


def _find_active_shop_by_slug(slug: str, db: Session) -> Shop:
    shop = db.query(Shop).filter(Shop.slug == slug, Shop.is_active == True).first()
    if shop is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Loja não encontrada.")
    return shop
