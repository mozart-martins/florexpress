from fastapi import APIRouter, Depends, UploadFile, File, status
from sqlalchemy.orm import Session

from app.auth.security import get_current_shop
from app.database import get_db
from app.models.shop import Shop
from app.schemas.product import (
    ProductCreateRequest,
    ProductUpdateRequest,
    StockAdjustmentRequest,
    ProductResponse,
)
from app.services import product_service

router = APIRouter(prefix="/api/dashboard/products", tags=["dashboard-products"])


@router.get("", response_model=list[ProductResponse])
def list_products(
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return product_service.list_shop_products(current_shop.id, db)


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    data: ProductCreateRequest,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return product_service.create_product(current_shop.id, data, db)


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: str,
    data: ProductUpdateRequest,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return product_service.update_product(current_shop.id, product_id, data, db)


@router.post("/{product_id}/image", response_model=ProductResponse)
def upload_product_image(
    product_id: str,
    image: UploadFile = File(...),
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return product_service.update_product_image(current_shop.id, product_id, image, db)


@router.patch("/{product_id}/toggle", response_model=ProductResponse)
def toggle_product(
    product_id: str,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return product_service.toggle_product_active_status(current_shop.id, product_id, db)


@router.patch("/{product_id}/stock", response_model=ProductResponse)
def adjust_stock(
    product_id: str,
    data: StockAdjustmentRequest,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return product_service.adjust_product_stock(current_shop.id, product_id, data, db)
