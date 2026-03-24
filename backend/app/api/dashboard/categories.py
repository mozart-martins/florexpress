from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.auth.security import get_current_shop
from app.database import get_db
from app.models.shop import Shop
from app.schemas.shop_category import ShopCategoryCreateRequest, ShopCategoryResponse
from app.services import category_service

router = APIRouter(prefix="/api/dashboard/categories", tags=["dashboard-categories"])


@router.get("", response_model=list[ShopCategoryResponse])
def list_categories(
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return category_service.list_shop_categories(current_shop.id, db)


@router.post("", response_model=ShopCategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    data: ShopCategoryCreateRequest,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    return category_service.create_category(current_shop.id, data, db)


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: str,
    current_shop: Shop = Depends(get_current_shop),
    db: Session = Depends(get_db),
):
    category_service.delete_category(current_shop.id, category_id, db)
