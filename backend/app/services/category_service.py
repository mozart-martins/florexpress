from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.shop_category import ShopCategory, DEFAULT_CATEGORIES
from app.schemas.shop_category import ShopCategoryCreateRequest


def list_shop_categories(shop_id: str, db: Session) -> list[ShopCategory]:
    return (
        db.query(ShopCategory)
        .filter(ShopCategory.shop_id == shop_id)
        .order_by(ShopCategory.name)
        .all()
    )


def create_category(shop_id: str, data: ShopCategoryCreateRequest, db: Session) -> ShopCategory:
    _assert_name_is_unique(shop_id, data.name, db)
    category = ShopCategory(shop_id=shop_id, name=data.name)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


def delete_category(shop_id: str, category_id: str, db: Session) -> None:
    category = _get_owned_category(shop_id, category_id, db)
    db.delete(category)
    db.commit()


def create_default_categories(shop_id: str, db: Session) -> None:
    for name in DEFAULT_CATEGORIES:
        db.add(ShopCategory(shop_id=shop_id, name=name))
    db.commit()


def _get_owned_category(shop_id: str, category_id: str, db: Session) -> ShopCategory:
    category = (
        db.query(ShopCategory)
        .filter(ShopCategory.id == category_id, ShopCategory.shop_id == shop_id)
        .first()
    )
    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Categoria não encontrada.")
    return category


def _assert_name_is_unique(shop_id: str, name: str, db: Session) -> None:
    exists = (
        db.query(ShopCategory)
        .filter(ShopCategory.shop_id == shop_id, ShopCategory.name == name)
        .first()
    )
    if exists:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Já existe uma categoria com esse nome.")
